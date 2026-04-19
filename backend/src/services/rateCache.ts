import { EventEmitter } from "node:events";

export interface RateEntry {
  base: string;
  target: string;
  rate: number;
  timestamp: string;
}

export class RateCache extends EventEmitter {
  private cache = new Map<string, RateEntry>();

  private key(base: string, target: string): string {
    return `${base}/${target}`;
  }

  update(rates: RateEntry[]): void {
    for (const entry of rates) {
      this.cache.set(this.key(entry.base, entry.target), entry);
    }
    this.emit("update", rates);
  }

  getLatest(base?: string): RateEntry[] {
    const entries = Array.from(this.cache.values());
    if (base) {
      return entries.filter((e) => e.base === base);
    }
    return entries;
  }

  getRate(base: string, target: string): RateEntry | undefined {
    return this.cache.get(this.key(base, target));
  }
}
