import { readFile } from 'node:fs/promises';
import { publicProfile } from './manfred';
import type { Portafolio } from './model/manfred.interface';

const source = 'https://raw.githubusercontent.com/hamelhmc/manfred/main/CV/MAC.json';

async function readProfile(): Promise<Portafolio> {
  const path = process.env.MANFRED_MAC_PATH;
  if (path) return JSON.parse(await readFile(path, 'utf8'));
  const response = await fetch(source, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Manfred no disponible (HTTP ${response.status})`);
  return response.json();
}

export const profile = publicProfile(await readProfile());
export const { links, project } = profile;
export const portrait = '/assets/images/profile.jpg';
export const cv = '/assets/HAMILTON_MERCADO_CUELLAR_CV.pdf';
