// 사이트 통계 — Neon(Postgres)
// GET  /api/stats → { visitors: { today, total }, plays: { [게임 id]: 횟수 }, totalPlays }
// POST /api/stats → 오늘 방문 한 번 기록하고 위와 같은 값 돌려줌
//   방문자는 하루에 한 사람(IP+브라우저 해시)당 한 번만 셈. 날짜는 한국 시간 기준.
import { neon } from '@neondatabase/serverless';
import { createHash } from 'node:crypto';

const DATABASE_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const sql = DATABASE_URL ? neon(DATABASE_URL) : null;
let tableReady = null;

function ensureTables() {
  tableReady ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS game_plays (id text PRIMARY KEY, plays bigint NOT NULL DEFAULT 0)`;
    await sql`CREATE TABLE IF NOT EXISTS site_visit_days (day date PRIMARY KEY, visitors bigint NOT NULL DEFAULT 0)`;
    await sql`CREATE TABLE IF NOT EXISTS site_visit_hits (day date NOT NULL, key text NOT NULL, PRIMARY KEY (day, key))`;
  })().catch(error => { tableReady = null; throw error; });
  return tableReady;
}

const json = (body, status = 200, cache = 'no-store') => Response.json(body, { status, headers: { 'Cache-Control': cache } });

async function readStats() {
  const [visits, plays] = await Promise.all([
    sql`SELECT
          COALESCE(SUM(visitors), 0) AS total,
          COALESCE(SUM(visitors) FILTER (WHERE day = (now() AT TIME ZONE 'Asia/Seoul')::date), 0) AS today
        FROM site_visit_days`,
    sql`SELECT id, plays FROM game_plays`,
  ]);
  const playMap = Object.fromEntries(plays.map(r => [r.id, Number(r.plays)]));
  return {
    visitors: { today: Number(visits[0].today), total: Number(visits[0].total) },
    plays: playMap,
    totalPlays: Object.values(playMap).reduce((a, b) => a + b, 0),
  };
}

export async function GET() {
  if (!sql) return json({ error: 'stats-not-configured' }, 503);
  try {
    await ensureTables();
    return json(await readStats(), 200, 'public, max-age=0, s-maxage=30, stale-while-revalidate=60');
  } catch (error) {
    console.error(error);
    return json({ error: 'stats-unavailable' }, 500);
  }
}

export async function POST(request) {
  if (!sql) return json({ error: 'stats-not-configured' }, 503);
  try {
    await ensureTables();
    const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
    const key = createHash('sha256').update(`visit|${ip}|${request.headers.get('user-agent') || ''}`).digest('hex').slice(0, 40);
    // 오늘 처음 온 사람이면 그날 방문자 +1 (IP는 해시로만 저장)
    const fresh = await sql`
      INSERT INTO site_visit_hits (day, key) VALUES ((now() AT TIME ZONE 'Asia/Seoul')::date, ${key})
      ON CONFLICT DO NOTHING RETURNING key`;
    if (fresh.length) {
      await sql`
        INSERT INTO site_visit_days (day, visitors) VALUES ((now() AT TIME ZONE 'Asia/Seoul')::date, 1)
        ON CONFLICT (day) DO UPDATE SET visitors = site_visit_days.visitors + 1`;
      // 가끔 지난 기록 정리 (하루 단위 중복 확인에만 쓰므로 이틀 지나면 필요 없음)
      if (Math.random() < 0.02) await sql`DELETE FROM site_visit_hits WHERE day < (now() AT TIME ZONE 'Asia/Seoul')::date - 2`;
    }
    return json(await readStats());
  } catch (error) {
    console.error(error);
    return json({ error: 'stats-unavailable' }, 500);
  }
}
