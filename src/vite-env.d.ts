/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MEDIUM_USERNAME?: string;
  readonly VITE_MEDIUM_PROXY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
