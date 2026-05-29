/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string;
  readonly VITE_APP_API_BASE_URL: string;
  readonly VITE_APP_UPLOAD_URL: string;
  readonly VITE_APP_APP_KEY: string;
  readonly VITE_APP_APP_SECRET: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
