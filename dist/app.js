const games = [
  { id: 1, title: "퇴근 버튼을 찾아라", category: "탈출", emoji: "🖱️", bg: "linear-gradient(135deg,#89eaff,#2157d8)", desc: "사라진 퇴근 버튼을 찾아 사무실에서 탈출하세요.", plays: 9821, short: true, rotate: "-9deg" },
  { id: 2, title: "김치 따귀 챔피언", category: "황당", emoji: "🥬", bg: "linear-gradient(135deg,#ffef3d,#ef3b16)", desc: "정확한 타이밍에 김치를 휘둘러 세계 챔피언이 되세요.", plays: 8450, short: true, rotate: "7deg" },
  { id: 3, title: "고양이 몰래 라면끓이기", category: "뇌정지", emoji: "🍜", bg: "linear-gradient(135deg,#ff9fdf,#702ec7)", desc: "고양이에게 들키면 스프를 빼앗깁니다.", plays: 7933, rotate: "-4deg" },
  { id: 4, title: "엄지손가락 올림픽", category: "손가락", emoji: "👍", bg: "linear-gradient(135deg,#61ef89,#098072)", desc: "아무 생각 없이 빠르게 누르는 정통 스포츠 게임.", plays: 7210, zero: true, rotate: "10deg" },
  { id: 5, title: "냉장고 속의 눈", category: "공포", emoji: "👁️", bg: "linear-gradient(135deg,#222,#8a062d)", desc: "새벽 세 시, 냉장고 문을 열지 말았어야 했습니다.", plays: 6894, rotate: "0deg" },
  { id: 6, title: "두더지에게 사과하기", category: "황당", emoji: "🦫", bg: "linear-gradient(135deg,#ffbd45,#7c3f15)", desc: "때리는 게임 아닙니다. 진심 어린 사과가 필요합니다.", plays: 5402, zero: true, rotate: "-8deg" },
  { id: 7, title: "3초 기억력 테스트", category: "뇌정지", emoji: "🧠", bg: "linear-gradient(135deg,#61d6ff,#7644e8)", desc: "설명을 읽는 동안 규칙을 잊게 되는 기억력 게임.", plays: 4788, short: true, rotate: "5deg" },
  { id: 8, title: "양말 짝꿍 대소동", category: "탈출", emoji: "🧦", bg: "linear-gradient(135deg,#ff8a72,#ffcf52)", desc: "세탁기 미궁에서 잃어버린 오른쪽 양말을 구출하세요.", plays: 4217, rotate: "8deg" },
  { id: 9, title: "파리와의 면접", category: "황당", emoji: "🪰", bg: "linear-gradient(135deg,#cffc4b,#3a6c08)", desc: "윙윙거리는 압박 질문에 침착하게 답변하세요.", plays: 3991, zero: true, rotate: "-12deg" },
  { id: 10, title: "전설의 리모컨", category: "손가락", emoji: "📺", bg: "linear-gradient(135deg,#ffe45b,#f04b36)", desc: "소파 틈새에서 리모컨을 발굴하는 액션 어드벤처.", plays: 3184, short: true, rotate: "6deg" },
  { id: 11, title: "계단이 하나 더 있다", category: "공포", emoji: "🪜", bg: "linear-gradient(135deg,#415065,#090b16)", desc: "분명 12층인데 계단은 왜 13개일까요.", plays: 2790, rotate: "-3deg" },
  { id: 12, title: "복사기와의 결투", category: "손가락", emoji: "📄", bg: "linear-gradient(135deg,#e6e6e6,#737373)", desc: "종이가 걸리기 전에 모든 버튼을 눌러버리세요.", plays: 2456, zero: true, rotate: "10deg" }
];

const grid = document.querySelector("#gameGrid");
const ranking = document.querySelector("#ranking");
const searchInput = document.querySelector("#searchInput");
const resultLabel = document.querySelector("#resultLabel");
const emptyState = document.querySelector("#emptyState");
const dialog = document.querySelector("#gameDialog");
let activeCategory = "전체";
let quickFilter = null;

function gameCard(game, index) {
  const sticker = index < 4 ? "NEW" : game.plays > 6000 ? "HOT" : "추천";
  return `
    <button class="game-card" data-id="${game.id}" aria-label="${game.title} 자세히 보기">
      <span class="thumb" data-sticker="${sticker}" style="--card-bg:${game.bg};--art-rotate:${game.rotate}">
        <span class="thumb-art">${game.emoji}</span><span class="spark">✦</span>
      </span>
      <h3>${game.title}</h3>
      <p>${game.category} · ${game.plays.toLocaleString()}번 플레이</p>
    </button>`;
}

function filteredGames() {
  const query = searchInput.value.trim().toLowerCase();
  return games.filter(game => {
    const categoryMatch = activeCategory === "전체" || game.category === activeCategory;
    const searchMatch = !query || `${game.title} ${game.category} ${game.desc}`.toLowerCase().includes(query);
    const quickMatch = quickFilter === "popular" ? game.plays >= 6000 : quickFilter === "short" ? game.short : quickFilter === "zero" ? game.zero : true;
    return categoryMatch && searchMatch && quickMatch;
  });
}

function render() {
  const list = filteredGames();
  grid.innerHTML = list.map(gameCard).join("");
  emptyState.hidden = list.length !== 0;
  grid.hidden = list.length === 0;
  resultLabel.textContent = list.length ? `총 ${list.length}개의 수상한 게임` : "게임 실종 사건 발생";
}

function openGame(id) {
  const game = games.find(item => item.id === Number(id));
  if (!game) return;
  document.querySelector("#dialogTitle").textContent = game.title;
  document.querySelector("#dialogDescription").textContent = game.desc;
  const art = document.querySelector("#dialogArt");
  art.textContent = game.emoji;
  art.style.setProperty("--dialog-bg", game.bg);
  document.querySelector(".nag-message").textContent = "";
  dialog.showModal();
}

function selectRandom() {
  const pool = filteredGames().length ? filteredGames() : games;
  openGame(pool[Math.floor(Math.random() * pool.length)].id);
}

ranking.innerHTML = [...games].sort((a, b) => b.plays - a.plays).slice(0, 5).map(game => `<li data-id="${game.id}"><span>${game.title}</span><small>▲</small></li>`).join("");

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
  document.querySelector(".nag-message").textContent = "개발자가 압박감을 느끼기 시작했습니다…";
});
document.querySelector("#topButton").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

const count = 1280 + Math.floor(Math.random() * 350);
document.querySelector("#visitorCount").textContent = count.toLocaleString();
render();
