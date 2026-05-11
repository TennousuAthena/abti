/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string;
  readonly VITE_ABTI_CONFIG_URL?: string;
  readonly VITE_ASSET_BASE_URL?: string;
  readonly VITE_ENABLE_3D?: string;
  readonly VITE_ENABLE_SHARE_POSTER?: string;
  readonly VITE_ENABLE_ANALYTICS?: string;
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
