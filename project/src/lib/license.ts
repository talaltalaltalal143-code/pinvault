import type { LicenseRecord } from './types';
import { getLicense, removeLicense, setLicense } from './db';

export const VALID_KEYS = [
  'KT-2026-A8K3',
  'KT-DEMO-2026',
  'PV-2026-A8K3',
  'PV-DEMO-2026',
];
const TOKEN_PREFIXES = ['KT-TX-', 'PV-TX-'];

export function normalizeKey(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, '');
}

export function isValidKey(key: string): boolean {
  return VALID_KEYS.includes(normalizeKey(key));
}

export function isTransferToken(key: string): boolean {
  const norm = normalizeKey(key);
  return TOKEN_PREFIXES.some((prefix) => norm.startsWith(prefix));
}

// Deterministic device fingerprint: screen + hardware + timezone + UA hash.
export async function deviceFingerprint(): Promise<string> {
  const parts = [
    `${screen.width}x${screen.height}x${window.devicePixelRatio || 1}`,
    `${navigator.hardwareConcurrency || 0}`,
    Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown',
    navigator.userAgent,
  ].join('|');
  const hash = await sha256Hex(parts);
  return hash.slice(0, 32);
}

export async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function activateWithKey(key: string): Promise<LicenseRecord> {
  const fingerprint = await deviceFingerprint();
  const rec: LicenseRecord = {
    key: normalizeKey(key),
    fingerprint,
    activatedAt: Date.now(),
  };
  await setLicense(rec);
  return rec;
}

export async function activateWithTransferToken(token: string): Promise<LicenseRecord> {
  const fingerprint = await deviceFingerprint();
  const rec: LicenseRecord = {
    key: normalizeKey(token),
    fingerprint,
    activatedAt: Date.now(),
    viaTransferToken: true,
  };
  await setLicense(rec);
  return rec;
}

// True when the stored license is bound to the current device.
export async function checkLicense(): Promise<LicenseRecord | null> {
  const lic = await getLicense();
  if (!lic) return null;
  const fp = await deviceFingerprint();
  if (lic.fingerprint !== fp) {
    // Device changed without transfer — treat as not activated.
    await removeLicense();
    return null;
  }
  return lic;
}

export async function deactivateAndMintToken(): Promise<string> {
  const lic = await getLicense();
  const fp = await deviceFingerprint();
  const seed = `${lic?.key || 'UNKNOWN'}|${fp}|${Date.now()}`;
  const hex = await sha256Hex(seed);
  const token = `KT-TX-${hex.slice(0, 6).toUpperCase()}-${hex
    .slice(6, 12)
    .toUpperCase()}-${hex.slice(12, 18).toUpperCase()}`;
  await removeLicense();
  return token;
}
