// packages/backend/config/index.ts
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'smol-toml';

export type TunasyncConfig = {
  tunasyncConfig?: string;
  tunasyncPort?: number;
  tunasyncWorkerID?: string;
  port?: number;
  host?: string;
};

export type AppConfig = TunasyncConfig;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const defaultConfigPath = path.resolve(__dirname, '..', 'config.toml');

let cachedConfig: AppConfig | null = null;
let cachedPath: string | null = null;

function resolveConfigPath(customPath?: string): string {
  return customPath || process.env.CONFIG_PATH || defaultConfigPath;
}

function readAndParseToml(filePath: string): AppConfig {
  if (!existsSync(filePath)) {
    return {};
  }
  const raw = readFileSync(filePath, 'utf8');
  if (!raw.trim()) {
    return {};
  }
  try {
    return parse(raw) as AppConfig;
  } catch (err) {
    const e = err as Error;
    throw new Error(`Failed to parse TOML at ${filePath}: ${e.message}`);
  }
}

export function loadConfig(customPath?: string): AppConfig {
  const p = resolveConfigPath(customPath);
  const cfg = readAndParseToml(p);
  cachedConfig = cfg;
  cachedPath = p;
  return cfg;
}

export const config: AppConfig = loadConfig();
