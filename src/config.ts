import fs from 'fs';
import path from 'path';
import os from 'os';
import type { Credentials, AppConfig, SavedSession } from './types.js';

// Config lives in ~/.internyeet/ — works in dev, bundled, and as a pkg'd .exe
const CONFIG_DIR = path.join(os.homedir(), '.internyeet');

const CREDS_PATH = path.join(CONFIG_DIR, 'credentials.json');
const CONFIG_PATH = path.join(CONFIG_DIR, 'config.json');
const SESSION_PATH = path.join(CONFIG_DIR, 'session.json');

export const DEFAULT_BASE_URL = 'https://vtuapi.internyet.in';

function ensureDir() {
  if (!fs.existsSync(CONFIG_DIR)) fs.mkdirSync(CONFIG_DIR, { recursive: true });
}

// ── Credentials ──────────────────────────────────────────────────────────────

export function loadCredentials(): Credentials | null {
  try {
    const raw = fs.readFileSync(CREDS_PATH, 'utf-8');
    return JSON.parse(raw) as Credentials;
  } catch {
    return null;
  }
}

export function saveCredentials(creds: Credentials): void {
  ensureDir();
  fs.writeFileSync(CREDS_PATH, JSON.stringify(creds, null, 2), { mode: 0o600 });
}

export function deleteCredentials(): void {
  try { fs.unlinkSync(CREDS_PATH); } catch {}
}

export function credentialsExist(): boolean {
  return fs.existsSync(CREDS_PATH);
}

// ── App config ────────────────────────────────────────────────────────────────

export function loadConfig(): AppConfig {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
    const c = JSON.parse(raw) as Partial<AppConfig>;
    return { baseUrl: c.baseUrl || DEFAULT_BASE_URL };
  } catch {
    return { baseUrl: DEFAULT_BASE_URL };
  }
}

export function saveConfig(cfg: AppConfig): void {
  ensureDir();
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2));
}

// ── Session (last used internship/skills) ─────────────────────────────────────

export function loadSession(): SavedSession | null {
  try {
    const raw = fs.readFileSync(SESSION_PATH, 'utf-8');
    return JSON.parse(raw) as SavedSession;
  } catch {
    return null;
  }
}

export function saveSession(s: SavedSession): void {
  ensureDir();
  fs.writeFileSync(SESSION_PATH, JSON.stringify(s, null, 2));
}

