const HOME = "https://www.youtube.com/";

// Если уже на /shorts/ — просим background перейти на главную
function checkUrl() {
  if (location.pathname.startsWith("/shorts")) {
    chrome.runtime.sendMessage({ action: "goHome" });
  }
}

// Перехватываем клики на ссылки /shorts/ ДО того как YouTube обработает их
document.addEventListener(
  "click",
  (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (href.startsWith("/shorts") || href.includes("youtube.com/shorts")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      chrome.runtime.sendMessage({ action: "goHome" });
    }
  },
  true // capture phase — срабатывает раньше обработчиков YouTube
);

// YouTube SPA: перехватываем pushState
const _push = history.pushState.bind(history);
history.pushState = function (...args) {
  const url = args[2] ? String(args[2]) : "";
  if (url.includes("/shorts")) {
    // Не даём YouTube изменить URL на /shorts/
    chrome.runtime.sendMessage({ action: "goHome" });
    return;
  }
  _push(...args);
};

// YouTube SPA: навигационное событие (на случай если pushState уже сработал)
document.addEventListener("yt-navigate-finish", checkUrl);
document.addEventListener("yt-page-data-updated", checkUrl);

// Скрываем элементы Shorts в DOM
function hideShorts() {
  // Полки
  document.querySelectorAll(
    "ytd-reel-shelf-renderer, ytd-rich-shelf-renderer[is-shorts], ytd-rich-shelf-renderer[feature='SHORTS']"
  ).forEach((el) => (el.style.display = "none"));

  // Кнопка Shorts в меню — по href и по тексту
  document.querySelectorAll(
    "ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer"
  ).forEach((el) => {
    const a = el.querySelector("a");
    const href = a ? (a.getAttribute("href") || "") : "";
    if (
      href.startsWith("/shorts") ||
      href.includes("youtube.com/shorts") ||
      el.textContent.trim() === "Shorts"
    ) {
      el.style.setProperty("display", "none", "important");
    }
  });

  // Карточки шортсов в ленте
  document.querySelectorAll(
    "ytd-rich-item-renderer, ytd-grid-video-renderer, ytd-video-renderer, ytd-compact-video-renderer"
  ).forEach((el) => {
    if (el.querySelector("a[href*='/shorts/']")) el.style.display = "none";
  });
}

new MutationObserver(hideShorts).observe(document.documentElement, {
  childList: true,
  subtree: true,
});

document.addEventListener("yt-navigate-finish", () => setTimeout(hideShorts, 300));

// Запуск
checkUrl();
[300, 800, 2000].forEach((ms) => setTimeout(hideShorts, ms));
