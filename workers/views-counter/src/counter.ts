import { DurableObject } from 'cloudflare:workers';

export interface CounterSnapshot {
  key: string;
  views: number;
  updatedAt: string;
}

/**
 * Single-threaded SQLite-backed Durable Object for atomic, race-free view counts.
 * Runs on Cloudflare Workers Free tier (100k rows written/day, 100k req/day).
 */
export class ViewsCounterDO extends DurableObject {
  private initialized = false;

  private ensureSchema(): void {
    if (this.initialized) return;
    this.ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS counters (
        key TEXT PRIMARY KEY,
        views INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL
      );
    `);
    this.initialized = true;
  }

  private readRow(key: string): CounterSnapshot {
    const cursor = this.ctx.storage.sql.exec<{ views: number; updated_at: string }>(
      'SELECT views, updated_at FROM counters WHERE key = ?',
      key,
    );
    const row = cursor.toArray()[0];
    return {
      key,
      views: row ? Number(row.views) : 0,
      updatedAt: row ? String(row.updated_at) : new Date().toISOString(),
    };
  }

  async increment(key: string): Promise<CounterSnapshot> {
    this.ensureSchema();
    const now = new Date().toISOString();
    this.ctx.storage.sql.exec(
      `INSERT INTO counters (key, views, updated_at)
       VALUES (?, 1, ?)
       ON CONFLICT(key) DO UPDATE SET
         views = views + 1,
         updated_at = excluded.updated_at`,
      key,
      now,
    );
    return this.readRow(key);
  }

  async peek(key: string): Promise<CounterSnapshot> {
    this.ensureSchema();
    return this.readRow(key);
  }

  async set(key: string, views: number): Promise<CounterSnapshot> {
    this.ensureSchema();
    const safeViews = Math.max(0, Math.floor(views));
    const now = new Date().toISOString();
    this.ctx.storage.sql.exec(
      `INSERT INTO counters (key, views, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET
         views = excluded.views,
         updated_at = excluded.updated_at`,
      key,
      safeViews,
      now,
    );
    return this.readRow(key);
  }
}
