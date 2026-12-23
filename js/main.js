/* =========================================================
   설정값 (필요에 따라 변경 후 README에 명시)
   ========================================================= */
const GITHUB_USERNAME = "jaderoh"; // ← 본인의 GitHub 아이디로 바꾸세요
const SCROLL_TOP_THRESHOLD = 300;  // 스크롤 탑 버튼 표시 기준(px)
const NAV_SCROLL_THRESHOLD = 60;   // 네비게이션 배경 변경 기준(px)
const OBSERVER_THRESHOLD = 0.2;    // Intersection Observer threshold
const THEME_KEY = "portfolio-theme";

/* =========================================================
   요소 선택 (querySelector / querySelectorAll)
   ========================================================= */
const root = document.documentElement;
const header = document.querySelector("#header");
const hamburger = document.querySelector("#hamburger");
const navMenu = document.querySelector("#nav-menu");
const navLinks = document.querySelectorAll(".nav__link");
const themeToggle = document.querySelector("#theme-toggle");
const scrollTopBtn = document.querySelector("#scroll-top");
const form = document.querySelector("#contact-form");
const formSuccess = document.querySelector("#form-success");
const projectsGrid = document.querySelector("#projects-grid");
const projectsStatus = document.querySelector("#projects-status");
const filtersEl = document.querySelector("#filters");
const sections = document.querySelectorAll("main section[id]");

document.querySelector("#year").textContent = new Date().getFullYear();

/* =========================================================
   상태 1) 다크 모드: 토글 → theme 상태 → 화면 스타일
   ========================================================= */
const themeState = { theme: "light" };

const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch (e) { /* 저장소 접근 불가 시 무시 */ }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const renderTheme = () => {
  const { theme } = themeState;
  root.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
  themeToggle.setAttribute("aria-label", theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환");
};

const setTheme = (theme) => {
  themeState.theme = theme;
  try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* 무시 */ }
  renderTheme();
};

themeToggle.addEventListener("click", () => {
  setTheme(themeState.theme === "dark" ? "light" : "dark");
});

themeState.theme = getInitialTheme();
renderTheme();

/* =========================================================
   햄버거 메뉴 (classList.toggle('active'))
   ========================================================= */
const setMenu = (open) => {
  navMenu.classList.toggle("active", open);
  hamburger.classList.toggle("active", open);
  hamburger.setAttribute("aria-expanded", String(open));
  hamburger.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
};

hamburger.addEventListener("click", () => {
  setMenu(!navMenu.classList.contains("active"));
});

/* =========================================================
   부드러운 스크롤 (메뉴/앵커 클릭)
   ========================================================= */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    const target = document.querySelector(targetId);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    setMenu(false);
  });
});

/* =========================================================
   스크롤 이벤트: 네비 배경 / 스크롤 탑 버튼 / 현재 섹션 표시
   ========================================================= */
const onScroll = () => {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > NAV_SCROLL_THRESHOLD);
  scrollTopBtn.classList.toggle("show", y > SCROLL_TOP_THRESHOLD);

  const offset = y + window.innerHeight * 0.35;
  let currentId = "";
  sections.forEach((section) => {
    if (section.offsetTop <= offset) currentId = section.id;
  });
  navLinks.forEach((link) => {
    link.classList.toggle("current", link.getAttribute("href") === `#${currentId}`);
  });
};

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

scrollTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* =========================================================
   스크롤 애니메이션 (Intersection Observer)
   ========================================================= */
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (isIntersecting) {
        target.classList.add("visible");
        observer.unobserve(target);
      }
    });
  },
  { threshold: OBSERVER_THRESHOLD }
);

const observeReveal = (scope = document) => {
  scope.querySelectorAll(".reveal:not(.visible)").forEach((el) => revealObserver.observe(el));
};
observeReveal();

/* =========================================================
   상태 3) 폼: 입력 → 유효성 상태 → 에러 메시지 표시/숨김
   ========================================================= */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const validators = {
  name: (value) => (value.trim() ? "" : "이름을 입력해 주세요."),
  email: (value) => {
    if (!value.trim()) return "이메일을 입력해 주세요.";
    return EMAIL_REGEX.test(value.trim()) ? "" : "올바른 이메일 형식이 아닙니다.";
  },
  message: (value) => {
    if (!value.trim()) return "메시지를 입력해 주세요.";
    return value.trim().length >= 10 ? "" : "메시지는 10자 이상 입력해 주세요.";
  },
};

const formState = { name: "", email: "", message: "" }; // 필드별 에러 메시지 ("" = 유효)

const renderFormErrors = () => {
  Object.entries(formState).forEach(([field, message]) => {
    const input = form.querySelector(`#${field}`);
    const errorEl = form.querySelector(`#${field}-error`);
    errorEl.textContent = message;
    input.classList.toggle("invalid", Boolean(message));
    input.setAttribute("aria-invalid", String(Boolean(message)));
  });
};

const validateField = (field) => {
  formState[field] = validators[field](form.elements[field].value);
};

Object.keys(validators).forEach((field) => {
  form.elements[field].addEventListener("input", () => {
    formSuccess.textContent = "";
    validateField(field);
    renderFormErrors();
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  Object.keys(validators).forEach(validateField);
  renderFormErrors();

  const firstInvalid = Object.keys(formState).find((field) => formState[field]);
  if (firstInvalid) {
    formSuccess.textContent = "";
    form.elements[firstInvalid].focus();
    return;
  }

  const { name } = Object.fromEntries(new FormData(form));
  formSuccess.textContent = `${name}님, 문의가 정상적으로 접수되었습니다. 감사합니다!`;
  form.reset();
  Object.keys(formState).forEach((field) => { formState[field] = ""; });
  renderFormErrors();
});

/* =========================================================
   상태 2) GitHub API: 요청 → loading/success/error/empty → 렌더링
   ========================================================= */
const projectsState = {
  status: "loading", // 'loading' | 'success' | 'error' | 'empty'
  repos: [],
  filter: "all",
};

const escapeHTML = (str = "") =>
  String(str).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

const createCard = ({ name, description, html_url, language, stargazers_count, updated_at }) => `
  <article class="project-card reveal">
    <h3>${escapeHTML(name)}</h3>
    <p>${escapeHTML(description) || "설명이 없습니다."}</p>
    <div class="project-card__meta">
      <span class="tag">${escapeHTML(language) || "기타"}</span>
      <span>⭐ ${stargazers_count} · ${new Date(updated_at).toLocaleDateString("ko-KR")}</span>
    </div>
    <a class="project-card__link" href="${html_url}" target="_blank" rel="noopener noreferrer">GitHub에서 보기 →</a>
  </article>`;

const renderFilters = () => {
  const { repos, filter, status } = projectsState;
  if (status !== "success") { filtersEl.innerHTML = ""; return; }

  const languages = [...new Set(repos.map(({ language }) => language || "기타"))];
  const buttons = ["all", ...languages];
  filtersEl.innerHTML = buttons
    .map((lang) => `<button type="button" class="filter-btn ${lang === filter ? "active" : ""}" data-filter="${escapeHTML(lang)}">${lang === "all" ? "전체" : escapeHTML(lang)}</button>`)
    .join("");
};

const renderProjects = () => {
  const { status, repos, filter } = projectsState;
  projectsGrid.innerHTML = "";
  projectsStatus.innerHTML = "";

  switch (status) {
    case "loading":
      projectsStatus.innerHTML = `<div class="spinner" aria-hidden="true"></div><p>로딩 중...</p>`;
      break;
    case "error":
      projectsStatus.innerHTML = `<p>프로젝트를 불러올 수 없습니다.</p><button type="button" class="btn btn--primary" id="retry-btn">다시 시도</button>`;
      break;
    case "empty":
      projectsStatus.innerHTML = `<p>표시할 프로젝트가 없습니다.</p>`;
      break;
    case "success": {
      const visible = repos.filter(({ language }) => filter === "all" || (language || "기타") === filter);
      projectsGrid.innerHTML = visible.map(createCard).join("");
      observeReveal(projectsGrid);
      break;
    }
  }
  renderFilters();
};

const setProjectsState = (patch) => {
  Object.assign(projectsState, patch);
  renderProjects();
};

const fetchRepos = async () => {
  setProjectsState({ status: "loading" });
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=30`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const repos = data.filter(({ fork }) => !fork); // 포크 저장소 제외
    setProjectsState({ repos, filter: "all", status: repos.length ? "success" : "empty" });
  } catch (error) {
    console.error("GitHub API 오류:", error);
    setProjectsState({ status: "error" });
  }
};

filtersEl.addEventListener("click", (event) => {
  const btn = event.target.closest(".filter-btn");
  if (btn) setProjectsState({ filter: btn.dataset.filter });
});

projectsStatus.addEventListener("click", (event) => {
  if (event.target.closest("#retry-btn")) fetchRepos();
});

fetchRepos();

/* =========================================================
   현재 시각 표시
   ========================================================= */
const clockEl = document.querySelector("#clock");

const renderClock = () => {
  const now = new Date();
  const date = now.toLocaleDateString("ko-KR", {
    year: "numeric", month: "long", day: "numeric", weekday: "long",
  });
  const time = now.toLocaleTimeString("ko-KR", {
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  clockEl.textContent = `${date} ${time}`;
  clockEl.setAttribute("datetime", now.toISOString());
};

renderClock();                  // 처음 한 번 바로 표시
setInterval(renderClock, 1000); // 이후 1초마다 갱신

/* =========================================================
   눈 쌓임
   ========================================================= */

const canvas = document.getElementById('snow');
const ctx = canvas.getContext('2d');

const STEP = 4;          // 바닥을 4px 칸으로 나눔
const MAX_HEIGHT = 120;  // 최대 적설 높이
let w, h, flakes, pile;

function newFlake(y = -10) {
  return {
    x: Math.random() * w,
    y,
    r: Math.random() * 2.5 + 1,       // 크기
    speed: Math.random() * 1 + 0.5,   // 낙하 속도
    phase: Math.random() * Math.PI * 2 // 흔들림 시작점
  };
}

function resize() {
  const widthChanged = window.innerWidth !== w;
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
  // 모바일 주소창 때문에 높이만 바뀔 때는 쌓인 눈을 유지
  if (widthChanged) {
    pile = new Array(Math.ceil(w / STEP)).fill(0); // 칸별 쌓인 높이
    flakes = Array.from({ length: 200 }, () => newFlake(Math.random() * h));
  }
}

// 이웃 칸보다 너무 높으면 옆으로 흘러내림
function smooth() {
  for (let i = 0; i < pile.length - 1; i++) {
    const diff = pile[i] - pile[i + 1];
    if (Math.abs(diff) > 2) {
      pile[i] -= diff / 4;
      pile[i + 1] += diff / 4;
    }
  }
}

function update() {
  flakes.forEach((f, n) => {
    f.y += f.speed;
    f.phase += 0.02;
    f.x += Math.sin(f.phase) * 0.5;
    f.x = (f.x + w) % w; // 화면 밖으로 나가면 반대편으로

    const i = Math.floor(f.x / STEP);
    if (f.y >= h - pile[i]) {           // 쌓인 눈에 닿으면
      if (pile[i] < MAX_HEIGHT) pile[i] += f.r;
      flakes[n] = newFlake();           // 위에서 다시 시작
    }
  });
  smooth();
}

function draw() {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = getComputedStyle(root).getPropertyValue('--color-snow');

  // 내리는 눈
  flakes.forEach(f => {
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // 쌓인 눈
  ctx.beginPath();
  ctx.moveTo(0, h);
  pile.forEach((height, i) => ctx.lineTo(i * STEP, h - height));
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener('resize', resize);
resize();

// 움직임 줄이기를 설정한 사용자에게는 실행하지 않음
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) loop();