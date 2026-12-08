// 게임별 공유 주소 — /play/<게임 id> (vercel.json 에서 이리로 연결)
// 사이트 첫 화면(index.html)을 그대로 돌려주되, 링크 미리보기 태그만 그 게임 것으로 바꿔 줌.
// 카톡·X 같은 미리보기 봇은 # 뒤를 못 읽어서, #play/… 주소로는 게임 썸네일이 안 뜨기 때문.
// 브라우저에서는 app.js 가 주소를 보고 바로 그 게임을 열어 줌.
const SITE = '심심풀이닷컴';

const escapeAttr = value => String(value ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const html = (body, status = 200) => new Response(body, {
  status,
  headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600' },
});

export async function GET(request) {
  const url = new URL(request.url);
  const id = String(url.searchParams.get('id') || '').slice(0, 80);
  const [page, data] = await Promise.all([
    fetch(new URL('/index.html', url)).then(res => (res.ok ? res.text() : null)).catch(() => null),
    fetch(new URL('/games.json', url)).then(res => res.json()).catch(() => ({ games: [] })),
  ]);
  const game = data.games?.find(item => item.id === id && item.playUrl);
  if (!game) return Response.redirect(new URL('/', url), 302);
  // 첫 화면을 못 읽으면 예전 방식 주소로 넘겨서라도 게임은 열리게
  if (!page) return Response.redirect(new URL(`/${url.search.replace(/[?&]id=[^&]*/, '').replace(/^&/, '?')}#play/${encodeURIComponent(game.id)}`, url), 302);

  // ?lang=en 처럼 언어를 붙여 공유하면 그 언어 문구로 (없으면 한국어)
  const lang = url.searchParams.get('lang');
  const text = field => game.i18n?.[lang]?.[field] || game[field] || '';
  const title = `${text('title')} - ${SITE}`;
  const shareUrl = new URL(`/play/${encodeURIComponent(game.id)}`, url).href;
  const tags = [
    `<meta name="description" content="${escapeAttr(text('description'))}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE}" />`,
    `<meta property="og:title" content="${escapeAttr(title)}" />`,
    `<meta property="og:description" content="${escapeAttr(text('description'))}" />`,
    `<meta property="og:url" content="${escapeAttr(shareUrl)}" />`,
    `<meta property="og:image" content="${escapeAttr(game.thumbnail || new URL('/og.png', url).href)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n    ');

  const start = page.indexOf('<!-- share:start -->');
  const end = page.indexOf('<!-- share:end -->');
  if (start < 0 || end < start) return html(page);
  const body = `${page.slice(0, start)}<!-- share:start -->\n    ${tags}\n    ${page.slice(end)}`
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(title)}</title>`);
  return html(body);
}
