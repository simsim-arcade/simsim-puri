// 게임 등록: 등록 요청 이슈 본문을 읽고 → 게임 주소의 simsim.json 을 받아 → games.json 에 추가/갱신한다.
// 사용: ISSUE_BODY="..." node scripts/register-game.mjs   (GitHub Actions 에서 자동 실행)
// 결과는 stdout 마지막 줄에 JSON 으로 출력 (워크플로가 이슈 댓글에 사용)
import { readFile, writeFile } from 'node:fs/promises';

const CATEGORIES = ['황당', '뇌정지', '손가락', '탈출', '공포'];
const GAMES_FILE = new URL('../games.json', import.meta.url);

function fail(message) {
  console.log(JSON.stringify({ ok: false, message }));
  process.exit(1);
}

// 이슈 양식 본문: "### 제목\n\n값" 형태
function parseIssueForm(body) {
  const fields = {};
  const parts = body.split(/^### /m).slice(1);
  for (const part of parts) {
    const [label, ...rest] = part.split('\n');
    const value = rest.join('\n').trim();
    fields[label.trim()] = value === '_No response_' ? '' : value;
  }
  return fields;
}

function cleanText(value, max) {
  return String(value ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function httpsUrl(value) {
  try {
    const url = new URL(String(value).trim());
    return url.protocol === 'https:' ? url : null;
  } catch { return null; }
}

const body = process.env.ISSUE_BODY ?? '';
const fields = parseIssueForm(body);
const playUrl = httpsUrl(fields['게임 플레이 주소']);
const repoUrl = httpsUrl(fields['GitHub 저장소 주소']);
if (!playUrl) fail('게임 플레이 주소가 https:// 로 시작하는 올바른 주소가 아니에요.');
if (!repoUrl || repoUrl.hostname !== 'github.com') fail('GitHub 저장소 주소가 올바르지 않아요. (예: https://github.com/simsim-arcade/my-game)');

// 게임 주소에서 simsim.json 받기
const base = new URL(playUrl.href.endsWith('/') ? playUrl.href : `${playUrl.href}/`);
let meta;
try {
  const response = await fetch(new URL('simsim.json', base), { headers: { 'User-Agent': 'simsim-puri-register' } });
  if (!response.ok) fail(`게임 주소에서 simsim.json 을 찾지 못했어요 (HTTP ${response.status}). 게임 폴더 맨 위에 simsim.json 을 넣고 다시 배포해 주세요.`);
  meta = await response.json();
} catch (error) {
  fail(`simsim.json 을 읽지 못했어요: ${error.message}`);
}

const title = cleanText(meta.title, 40);
const description = cleanText(meta.description, 160);
if (!title) fail('simsim.json 에 title(게임 이름)이 없어요.');
if (!description) fail('simsim.json 에 description(한 줄 소개)이 없어요.');
const category = CATEGORIES.includes(fields['카테고리']) ? fields['카테고리'] : CATEGORIES.includes(meta.category) ? meta.category : '황당';
let thumbnail = null;
if (meta.thumbnail) {
  const thumb = new URL(meta.thumbnail, base);
  if (thumb.protocol === 'https:') thumbnail = thumb.href;
}
const [, owner, repo] = repoUrl.pathname.split('/');
if (!owner || !repo) fail('GitHub 저장소 주소에서 저장소 이름을 찾지 못했어요.');
const id = `${owner}-${repo}`.toLowerCase().replace(/[^a-z0-9-]/g, '-');

const entry = {
  id,
  title,
  description,
  author: cleanText(meta.author, 30) || owner,
  category,
  emoji: cleanText(meta.emoji, 4) || '🎮',
  thumbnail,
  playUrl: base.href,
  repo: `https://github.com/${owner}/${repo}`,
  controls: cleanText(meta.controls, 120),
  short: Boolean(meta.flags?.short),
  zero: Boolean(meta.flags?.zero),
  addedAt: new Date().toISOString().slice(0, 10),
};

// 선택: 다른 언어 번역 { "en": { "title", "description", "controls", "author" }, "ja": … }
const LANGS = ['en', 'ja', 'zh', 'fr', 'de'];
const LIMITS = { title: 40, description: 160, controls: 120, author: 30 };
if (meta.i18n && typeof meta.i18n === 'object') {
  const i18n = {};
  for (const lang of LANGS) {
    const source = meta.i18n[lang];
    if (!source || typeof source !== 'object') continue;
    const fields = {};
    for (const [field, max] of Object.entries(LIMITS)) {
      const text = cleanText(source[field], max);
      if (text) fields[field] = text;
    }
    if (Object.keys(fields).length) i18n[lang] = fields;
  }
  if (Object.keys(i18n).length) entry.i18n = i18n;
}

const data = JSON.parse(await readFile(GAMES_FILE, 'utf8'));
const index = data.games.findIndex(game => game.id === id);
let action;
if (index >= 0) {
  entry.addedAt = data.games[index].addedAt || entry.addedAt; // 처음 등록한 날짜는 유지
  data.games[index] = { ...data.games[index], ...entry };
  action = 'updated';
} else {
  data.games.unshift(entry);
  action = 'added';
}
await writeFile(GAMES_FILE, `${JSON.stringify(data, null, 2)}\n`);
console.log(JSON.stringify({ ok: true, action, id, title, playUrl: entry.playUrl }));
