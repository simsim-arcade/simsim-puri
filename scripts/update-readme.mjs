// README 의 "지금 있는 게임" 표를 games.json 으로 다시 만든다 (최신 등록순).
// 사용: node scripts/update-readme.mjs   (게임 등록 워크플로에서 자동 실행)
// README 안의 <!-- games:start --> 와 <!-- games:end --> 사이만 바꾸고 나머지 글은 그대로 둔다.
import { readFile, writeFile } from 'node:fs/promises';

const README = new URL('../README.md', import.meta.url);
const GAMES = new URL('../games.json', import.meta.url);
const START = '<!-- games:start -->';
const END = '<!-- games:end -->';

const cell = value => String(value ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();

const { games } = JSON.parse(await readFile(GAMES, 'utf8'));
const listed = games
  .filter(game => game.playUrl)
  .map((game, order) => ({ game, order }))
  // 최신 등록순, 같은 날이면 games.json 순서 유지
  .sort((a, b) => String(b.game.addedAt || '').localeCompare(String(a.game.addedAt || '')) || a.order - b.order)
  .map(({ game }) => game);

const rows = listed.map(game => {
  const thumb = game.thumbnail ? `<img src="${cell(game.thumbnail)}" width="180">` : cell(game.emoji);
  return `| ${thumb} | **[${cell(game.title)}](${cell(game.playUrl)})** | ${cell(game.description)} |`;
});
const table = ['| | 게임 | |', '|---|---|---|', ...rows].join('\n');

const text = await readFile(README, 'utf8');
const start = text.indexOf(START);
const end = text.indexOf(END);
if (start < 0 || end < start) {
  console.error(`README.md 에 ${START} … ${END} 표시가 없어서 표를 바꾸지 않았어요.`);
  process.exit(1);
}
const next = `${text.slice(0, start + START.length)}\n${table}\n${text.slice(end)}`;
if (next !== text) await writeFile(README, next);
console.log(next === text ? 'README 표 그대로' : `README 표 갱신 (게임 ${listed.length}개)`);
