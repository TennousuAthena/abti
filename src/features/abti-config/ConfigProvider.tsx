import { createContext, createResource, useContext, type JSX } from 'solid-js';
import type { AbtiConfig } from '../../types/abti';
import { loadAbtiConfig } from './configLoader';

interface ConfigContextValue {
  config: () => AbtiConfig | undefined;
  loading: () => boolean;
  error: () => unknown;
  refetch: () => void;
}

const ConfigContext = createContext<ConfigContextValue>();

export function ConfigProvider(props: { children: JSX.Element }) {
  const [config, controls] = createResource(loadAbtiConfig);
  const value: ConfigContextValue = {
    config,
    loading: () => config.loading,
    error: () => config.error,
    refetch: () => void controls.refetch(),
  };

  return <ConfigContext.Provider value={value}>{props.children}</ConfigContext.Provider>;
}

export function useAbtiConfig() {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useAbtiConfig must be used within ConfigProvider');
  }
  return context;
}
