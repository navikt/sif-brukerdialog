/// <reference types="vite/client" />

declare const __IS_DEMO__: boolean;
declare const __IS_GITHUB_PAGES__: boolean;

interface ImportMetaEnv {
    readonly IS_PLAYWRIGHT: boolean | undefined;
}
