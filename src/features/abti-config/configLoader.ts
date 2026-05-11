import type { AbtiConfig } from '../../types/abti';
import { abtiConfigSchema } from './configSchema';

const defaultConfigUrl = '/config/abti_frontend_config_v1.json';

export async function loadAbtiConfig(): Promise<AbtiConfig> {
  const url = import.meta.env.VITE_ABTI_CONFIG_URL || defaultConfigUrl;
  const response = await fetch(url, { cache: 'no-cache' });

  if (!response.ok) {
    throw new Error(`Failed to load ABTI config: ${response.status}`);
  }

  const json = await response.json();
  return abtiConfigSchema.parse(json) as AbtiConfig;
}
