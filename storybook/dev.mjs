import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { dirname, resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

import configuration from './storybooks.json' with { type: 'json' };

const { port: compositionPort, storybooks } = configuration;
const root = fileURLToPath(new URL('../', import.meta.url));
const instances = [...storybooks, { workspace: 'storybook', port: compositionPort }];
const children = [];
const shutdown = new AbortController();
let stopping = false;

function stop(code) {
    if (stopping) {
        return;
    }
    stopping = true;
    process.exitCode = code;
    shutdown.abort();
    for (const child of children) {
        child.kill('SIGTERM');
    }
}

process.once('SIGINT', () => stop(130));
process.once('SIGTERM', () => stop(143));

const commands = instances.map((instance) => {
    const cwd = resolve(root, instance.workspace);
    if (!existsSync(resolve(cwd, 'node_modules/storybook/package.json'))) {
        throw new Error(
            `${instance.workspace}: Storybook is not installed. Run pnpm install from the repository root.`,
        );
    }
    const require = createRequire(resolve(cwd, 'package.json'));
    const packagePath = require.resolve('storybook/package.json');
    const { bin } = JSON.parse(readFileSync(packagePath, 'utf8'));
    return { ...instance, cwd, cli: resolve(dirname(packagePath), bin) };
});

await Promise.all(
    commands.map(
        ({ port }) =>
            new Promise((resolve, reject) => {
                const server = createServer();
                server.once('error', reject);
                server.listen(port, 'localhost', () => server.close((error) => (error ? reject(error) : resolve())));
            }),
    ),
);

function start({ workspace, port, cwd, cli }) {
    if (stopping) {
        return;
    }
    console.log(`${workspace}: http://localhost:${port}`);
    const args = [
        cli,
        'dev',
        '--host',
        'localhost',
        '--port',
        String(port),
        '--exact-port',
        '--ci',
        '--disable-telemetry',
        '--no-version-updates',
    ];
    const child = spawn(process.execPath, args, { cwd, stdio: 'inherit' });
    children.push(child);
    child.once('error', (error) => {
        console.error(`${workspace}:`, error);
        stop(1);
    });
    child.once('exit', (code, signal) => {
        if (!stopping) {
            console.error(`${workspace} stopped (${signal ?? code}).`);
            stop(code || 1);
        }
    });
}

async function waitUntilReady({ workspace, port }) {
    const url = `http://localhost:${port}`;
    const deadline = Date.now() + 90_000;
    let lastError;

    while (Date.now() < deadline) {
        shutdown.signal.throwIfAborted();
        try {
            const signal = AbortSignal.any([shutdown.signal, AbortSignal.timeout(5_000)]);
            const indexResponse = await fetch(`${url}/index.json`, { signal });
            if (!indexResponse.ok) {
                throw new Error(`index.json: HTTP ${indexResponse.status}`);
            }
            const index = await indexResponse.json();
            if (!index.entries || Object.keys(index.entries).length === 0) {
                throw new Error('No stories found in index.json.');
            }
            const previewResponse = await fetch(`${url}/iframe.html`, { signal });
            if (!previewResponse.ok) {
                throw new Error(`iframe.html: HTTP ${previewResponse.status}`);
            }
            await previewResponse.body?.cancel();
            console.log(`${workspace}: ready`);
            return;
        } catch (error) {
            shutdown.signal.throwIfAborted();
            lastError = error;
            await setTimeout(1_000, undefined, { signal: shutdown.signal });
        }
    }

    throw new Error(`${workspace} did not become ready at ${url}: ${lastError}`, { cause: lastError });
}

try {
    for (const command of commands.filter(({ workspace }) => workspace !== 'storybook')) {
        start(command);
    }
    console.log('\nWaiting for referenced Storybooks before starting composition...');
    await Promise.all(storybooks.map(waitUntilReady));
    start(commands.find(({ workspace }) => workspace === 'storybook'));
    await waitUntilReady({ workspace: 'storybook', port: compositionPort });
    console.log(`\nV2 Storybook: http://localhost:${compositionPort}\nCtrl+C stops all Storybooks.`);
} catch (error) {
    if (!stopping) {
        console.error(error);
        stop(1);
    }
}
