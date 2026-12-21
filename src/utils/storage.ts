import { PerangkatPackage } from '../types/perangkat';

const STORAGE_KEY = 'guru_pintar_archive_v1';
const MAX_SAVED_ITEMS = 25;

export function loadArchive(): PerangkatPackage[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as PerangkatPackage[];
  } catch {
    return [];
  }
}

export function saveArchive(items: PerangkatPackage[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_SAVED_ITEMS)));
  } catch {
    // Abaikan jika penyimpanan penuh
  }
}

export function upsertArchiveItem(pkg: PerangkatPackage): PerangkatPackage[] {
  const existing = loadArchive().filter((item) => item.id !== pkg.id);
  const next = [pkg, ...existing].slice(0, MAX_SAVED_ITEMS);
  saveArchive(next);
  return next;
}

export function deleteArchiveItem(id: string): PerangkatPackage[] {
  const next = loadArchive().filter((item) => item.id !== id);
  saveArchive(next);
  return next;
}
