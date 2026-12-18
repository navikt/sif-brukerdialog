import { execFileSync } from 'node:child_process';

export const getBuildBranch = (): string =>
    process.env.GITHUB_REF_NAME ||
    execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim();
