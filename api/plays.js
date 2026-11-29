// 게임별 플레이 수 — Neon(Postgres)
// GET  /api/plays          → { plays: { [게임 id]: 횟수 } }
// POST /api/plays {id}     → 한 번 더하고 { id, plays } (같은 사람·같은 게임은 30분에 한 번만 셈)
import { neon } from '@neondatabase/serverless';
import { createHash } from 'node:crypto';

const DATABASE_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const sql = DATABASE_URL ? neon(DATABASE_URL) : null;
const REPEAT_MINUTES = 30;
let tableReady = null;

function ensureTables() {
  tableReady ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS game_plays (id text PRIMARY KEY, plays bigint NOT NULL DEFAULT 0)`;
    await sql`CREATE TABLE IF NOT EXISTS game_play_hits (key text PRIMARY KEY, at timestamptz NOT NULL DEFAULT now())`;
  })().catch(error => { tableReady = null; throw error; });
  return tableReady;
}

const json = (body, status = 200, cache = 'no-store') => Response.json(body, { status, headers: { 'Cache-Control': cache } });

// 등록된 게임 id 만 셈 (아무 값이나 쌓이지 않게)
async function knownIds(request) {
  const res = await fetch(new URL('/games.json', request.url));
  const data = await res.json();
  return new Set(data.games.filter(g => g.playUrl).map(g => String(g.id)));
}

export async function GET() {
  if (!sql) return json({ error: 'plays-not-configured' }, 503);
  try {
    await ensureTables();
    const rows = await sql`SELECT id, plays FROM game_plays`;
    return json({ plays: Object.fromEntries(rows.map(r => [r.id, Number(r.plays)])) }, 200, 'public, max-age=0, s-maxage=30, stale-while-revalidate=60');
  } catch (error) {
    console.error(error);
    return json({ error: 'plays-unavailable' }, 500);
  }
}

export async function POST(request) {
  if (!sql) return json({ error: 'plays-not-configured' }, 503);
  let id;
  try { ({ id } = await request.json()); } catch { return json({ error: 'bad-request' }, 400); }
  id = String(id ?? '').slice(0, 80);
  try {
    if (!(await knownIds(request)).has(id)) return json({ error: 'unknown-game' }, 404);
    await ensureTables();
    const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
    const key = createHash('sha256').update(`${ip}|${request.headers.get('user-agent') || ''}|${id}`).digest('hex').slice(0, 40);
    // 최근에 센 적 있으면 넘어감 (IP는 해시로만 저장)
    const fresh = await sql`
      INSERT INTO game_play_hits (key, at) VALUES (${key}, now())
      ON CONFLICT (key) DO UPDATE SET at = now()
      WHERE game_play_hits.at < now() - make_interval(mins => ${REPEAT_MINUTES})
      RETURNING key`;
    let rows;
    if (fresh.length) rows = await sql`INSERT INTO game_plays (id, plays) VALUES (${id}, 1) ON CONFLICT (id) DO UPDATE SET plays = game_plays.plays + 1 RETURNING plays`;
    else rows = await sql`SELECT plays FROM game_plays WHERE id = ${id}`;
    // 가끔 오래된 기록 정리
    if (Math.random() < 0.02) await sql`DELETE FROM game_play_hits WHERE at < now() - interval '1 day'`;
    return json({ id, plays: Number(rows[0]?.plays || 0), counted: fresh.length > 0 });
  } catch (error) {
    console.error(error);
    return json({ error: 'plays-unavailable' }, 500);
  }
}
