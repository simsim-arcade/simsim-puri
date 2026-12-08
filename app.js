// 게임 목록은 games.json 에서 불러옴 (등록 요청이 승인되면 자동으로 추가됨)
let games = [];
let plays = null;   // { 게임 id: 플레이 수 } — 서버에서 불러옴 (못 불러오면 표시 안 함)
const playCount = game => (plays ? plays[game.id] || 0 : null);
const { t, gameText } = window.simsimI18n;
const i18n = window.simsimI18n;
const num = n => n.toLocaleString(i18n.lang);
const catName = category => t(`cat.${category}`);
const isPlayable = game => Boolean(game.playUrl);

const grid = document.querySelector("#gameGrid");
const ranking = document.querySelector("#ranking");
const searchInput = document.querySelector("#searchInput");
const resultLabel = document.querySelector("#resultLabel");
const emptyState = document.querySelector("#emptyState");
const dialog = document.querySelector("#gameDialog");
let activeCategory = "전체";
let quickFilter = null;

const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

function gameCard(game, index) {
  const playable = isPlayable(game);
  const sticker = playable ? "PLAY" : index < 4 ? "NEW" : game.plays > 6000 ? "HOT" : t("stickerPick");
  const art = playable && game.thumbnail
    ? `<img class="thumb-img" src="${escapeHtml(game.thumbnail)}" alt="" loading="lazy">`
    : `<span class="thumb-art">${escapeHtml(game.emoji)}</span><span class="spark">✦</span>`;
  const count = playCount(game);
  const meta = playable
    ? `${escapeHtml(catName(game.category))} · ${count === null ? escapeHtml(t("playable")) : `<span class="plays">${escapeHtml(t("plays", { n: num(count) }))}</span>`}`
    : `${escapeHtml(catName(game.category))} · ${escapeHtml(t("comingSoon"))}`;
  return `
    <button class="game-card${playable ? " playable" : ""}" data-id="${escapeHtml(game.id)}" aria-label="${escapeHtml(t("details", { title: gameText(game, "title") }))}">
      <span class="thumb" data-sticker="${sticker}" style="--card-bg:${escapeHtml(game.bg || "linear-gradient(135deg,#ffe45b,#ff7a00)")};--art-rotate:${escapeHtml(game.rotate || "0deg")}">
        ${art}
      </span>
      <h3>${escapeHtml(gameText(game, "title"))}</h3>
      <p>${meta}</p>
    </button>`;
}

function filteredGames() {
  const query = searchInput.value.trim().toLowerCase();
  return games.filter(game => {
    const categoryMatch = activeCategory === "전체" || game.category === activeCategory;
    const haystack = [game.title, game.category, game.description, gameText(game, "title"), gameText(game, "description"), catName(game.category)].join(" ");
    const searchMatch = !query || haystack.toLowerCase().includes(query);
    const quickMatch = quickFilter === "short" ? game.short : quickFilter === "zero" ? game.zero : true;
    return categoryMatch && searchMatch && quickMatch;
  });
}

function render() {
  const list = filteredGames();
  grid.innerHTML = list.map(gameCard).join("");
  emptyState.hidden = list.length !== 0;
  grid.hidden = list.length === 0;
  resultLabel.textContent = list.length ? t("total", { n: num(list.length) }) : t("none");
  resultLabel.removeAttribute("data-i18n");
}

let dialogGame = null;
function openGame(id) {
  const game = games.find(item => String(item.id) === String(id));
  if (!game) return;
  dialogGame = game;
  const playable = isPlayable(game);
  document.querySelector("#dialogTitle").textContent = gameText(game, "title");
  document.querySelector("#dialogDescription").textContent = gameText(game, "description");
  const art = document.querySelector("#dialogArt");
  art.replaceChildren();
  art.classList.toggle("has-image", Boolean(playable && game.thumbnail));
  if (playable && game.thumbnail) {
    const img = document.createElement("img");
    img.src = game.thumbnail; img.alt = "";
    art.append(img);
  } else art.textContent = game.emoji;
  art.style.setProperty("--dialog-bg", game.bg || "#ffe400");
  document.querySelector(".dialog-badge").textContent = playable ? t("playable") : t("comingSoon");
  document.querySelector(".dialog-badge").classList.toggle("live", playable);
  const info = document.querySelector("#dialogInfo");
  info.replaceChildren();
  if (playable) {
    const count = playCount(game);
    for (const [label, value] of [[t("infoControls"), gameText(game, "controls")], [t("infoAuthor"), gameText(game, "author")], [t("infoPlays"), count === null ? "" : t("playsShort", { n: num(count) })]]) {
      if (!value) continue;
      const row = document.createElement("span");
      const b = document.createElement("b"); b.textContent = label;
      row.append(b, ` ${value}`);
      info.append(row);
    }
  }
  info.hidden = !info.childElementCount;
  document.querySelector(".dialog-action").textContent = playable ? t("playNow") : t("nag");
  document.querySelector(".nag-message").textContent = "";
  if (!dialog.open) dialog.showModal();
}

// ── 게임 플레이 화면 (사이트 안에서 전체 화면으로) ──
const player = document.querySelector("#gamePlayer");
const frame = document.querySelector("#gameFrame");
function playGame(game, { updateHash = true } = {}) {
  if (!isPlayable(game)) return;
  if (dialog.open) dialog.close();
  document.querySelector("#playerTitle").textContent = gameText(game, "title");
  // 사이트 언어를 게임에도 알려 줌 (?lang=en 등 — 지원하는 게임만 반영, 나머지는 무시)
  const url = new URL(game.playUrl);
  url.searchParams.set("lang", i18n.lang);
  document.querySelector("#playerNewTab").href = url.href;
  frame.src = url.href;
  player.hidden = false;
  document.body.classList.add("playing");
  frame.focus();
  countPlay(game);
  // 주소창도 공유용 주소(/play/게임id)로 — 이 주소를 그대로 붙여 넣으면 카톡·X에 게임 썸네일이 떠요
  if (updateHash) history.pushState(null, "", `/play/${encodeURIComponent(game.id)}${location.search}`);
}
function closePlayer({ updateHash = true } = {}) {
  if (player.hidden) return;
  player.hidden = true;
  frame.src = "about:blank";
  document.body.classList.remove("playing");
  if (document.fullscreenElement) document.exitFullscreen?.();
  if (updateHash) history.pushState(null, "", `/${location.search}`);
}
function syncFromHash() {
  // 예전 주소(#play/게임id)로 들어오면 새 주소(/play/게임id)로 바꿔 줌
  const legacy = location.hash.match(/^#play\/(.+)$/);
  if (legacy) history.replaceState(null, "", `/play/${legacy[1]}${location.search}`);
  const match = location.pathname.match(/^\/play\/([^/]+)\/?$/);
  const game = match && games.find(item => item.id === decodeURIComponent(match[1]));
  if (game) playGame(game, { updateHash: false });
  else {
    if (match && gamesLoaded) history.replaceState(null, "", `/${location.search}`); // 없는 게임 주소
    closePlayer({ updateHash: false });
  }
}
document.querySelector("#playerClose").addEventListener("click", () => closePlayer());
document.querySelector("#playerFullscreen").addEventListener("click", () => player.requestFullscreen?.());
addEventListener("popstate", syncFromHash);

function selectRandom() {
  const pool = filteredGames().length ? filteredGames() : games;
  openGame(pool[Math.floor(Math.random() * pool.length)].id);
}


document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    quickFilter = null;
    document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item === button));
    render();
  });
});

document.querySelectorAll("[data-quick]").forEach(button => {
  button.addEventListener("click", () => {
    quickFilter = button.dataset.quick === "new" ? null : button.dataset.quick;
    activeCategory = "전체";
    document.querySelectorAll(".nav-item").forEach((item, index) => item.classList.toggle("active", index === 0));
    render();
  });
});

grid.addEventListener("click", event => {
  const card = event.target.closest(".game-card");
  if (card) openGame(card.dataset.id);
});
ranking.addEventListener("click", event => {
  const item = event.target.closest("li");
  if (item) openGame(item.dataset.id);
});

document.querySelector("#searchButton").addEventListener("click", render);
searchInput.addEventListener("input", render);
searchInput.addEventListener("keydown", event => { if (event.key === "Enter") render(); });
document.querySelector("#randomGame").addEventListener("click", selectRandom);
document.querySelector("#luckyButton").addEventListener("click", selectRandom);
document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
document.querySelector(".dialog-action").addEventListener("click", () => {
  if (dialogGame && isPlayable(dialogGame)) { playGame(dialogGame); return; }
  document.querySelector(".nag-message").textContent = t("nagMessage");
});
document.querySelector("#topButton").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));


// 플레이 수: 게임을 열 때 한 번 셈 (같은 브라우저는 30분에 한 번)
// 사이트 통계: 오늘 처음 온 브라우저면 방문 기록(POST), 아니면 읽기만(GET)
let stats = null;
async function loadStats() {
  try {
    const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
    let first = false;
    try { first = localStorage.getItem("simsim-visit") !== today; } catch { /* 무시 */ }
    const res = await fetch("/api/stats", { method: first ? "POST" : "GET" });
    if (!res.ok) return;
    stats = await res.json();
    if (first) try { localStorage.setItem("simsim-visit", today); } catch { /* 무시 */ }
    plays = stats.plays || {};
    renderAll();
  } catch { /* 통계 없이도 사이트는 동작 */ }
}

function renderStats() {
  const rows = document.querySelectorAll(".stat-live");
  rows.forEach(row => { row.hidden = !stats; });
  if (!stats) return;
  document.querySelector("#todayVisitors").textContent = num(stats.visitors.today);
  document.querySelector("#totalVisitors").textContent = num(stats.visitors.total);
  document.querySelector("#totalPlays").textContent = num(Object.values(plays || {}).reduce((a, b) => a + b, 0));
}

function countPlay(game) {
  // 서버가 제대로 셌을 때만 "셌음" 표시를 남김 (서버가 꺼져 있을 땐 다음에 다시 시도)
  const key = `simsim-play:${game.id}`;
  let last = 0;
  try { last = Number(localStorage.getItem(key) || 0); } catch { /* 무시 */ }
  if (Date.now() - last < 30 * 60 * 1000) return;
  fetch("/api/plays", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: game.id }) })
    .then(res => (res.ok ? res.json() : null))
    .then(data => {
      if (!data) return;
      try { localStorage.setItem(key, String(Date.now())); } catch { /* 무시 */ }
      if (plays) { plays[game.id] = data.plays; render(); renderStats(); }
    })
    .catch(() => {});
}

async function loadGames() {
  try {
    const response = await fetch("/games.json", { cache: "no-cache" });
    const data = await response.json();
    // 실제로 플레이 가능한 게임을 먼저, 그 안에서는 최근 등록 순
    games = data.games.slice().sort((a, b) => Number(isPlayable(b)) - Number(isPlayable(a)) || String(b.addedAt || "").localeCompare(String(a.addedAt || "")));
  } catch (error) {
    console.error(error);
    resultLabel.textContent = t("loadFail");
    resultLabel.removeAttribute("data-i18n");
  }
  gamesLoaded = true;
  renderAll();
  syncFromHash();
  loadStats();
}
// 게임 올리기 · 제보: 사장님께 메일 (주소는 HTML 에 그대로 두지 않고 여기서 조립 → 스팸 수집 줄이기)
const CONTACT = ["eunnaraes", "gmail.com"];
function updateContactLinks() {
  const href = `mailto:${CONTACT.join("@")}?subject=${encodeURIComponent(t("mailSubject"))}&body=${encodeURIComponent(t("mailBody"))}`;
  document.querySelectorAll(".contact-link").forEach(link => { link.href = href; });
}

// 언어 바뀌면 다시 그리기
let gamesLoaded = false;
function renderAll() {
  updateContactLinks();
  renderStats();
  document.querySelector("#gameCount").textContent = gamesLoaded ? num(games.length) : "-";
  document.querySelector("#zoneBody").innerHTML = t("zoneBody", { n: gamesLoaded ? num(games.length) : "-" });
  if (!gamesLoaded) return;
  // 새로 올라온 게임 (등록 날짜 순)
  ranking.innerHTML = [...games].sort((a, b) => String(b.addedAt || "").localeCompare(String(a.addedAt || ""))).slice(0, 5)
    .map(game => `<li data-id="${escapeHtml(game.id)}"><span>${escapeHtml(gameText(game, "title"))}</span><small>${escapeHtml(String(game.addedAt || "").slice(5).replace("-", "."))}</small></li>`).join("");
  render();
  if (dialog.open && dialogGame) openGame(dialogGame.id);
  const playing = !player.hidden && games.find(game => frame.src && game.playUrl && frame.src.startsWith(game.playUrl));
  if (playing) document.querySelector("#playerTitle").textContent = gameText(playing, "title");
}

const langSelect = document.querySelector("#langSelect");
langSelect.innerHTML = i18n.LANGS.map(({ code, name }) => `<option value="${code}" lang="${code}">${name}</option>`).join("");
langSelect.value = i18n.lang;
langSelect.addEventListener("change", () => i18n.setLang(langSelect.value));
i18n.onChange(code => { langSelect.value = code; renderAll(); });
i18n.apply();
renderAll();
loadGames();
