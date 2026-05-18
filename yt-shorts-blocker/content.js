let enabled = true;

// Читаем состояние при загрузке
chrome.storage.sync.get({ enabled: true }, (data) => {
  enabled = data.enabled;
  if (enabled) {
    checkUrl();
    hideShorts();
  }
});

// Реагируем на переключение в попапе без перезагрузки страницы
chrome.storage.onChanged.addListener((changes) => {
  if (changes.enabled !== undefined) {
    enabled = changes.enabled.newValue;
    if (enabled) {
      checkUrl();
      hideShorts();
    } else {
      location.reload();
    }
  }
});

function checkUrl() {
  if (!enabled) return;
  if (location.pathname.startsWith("/shorts")) {
    chrome.runtime.sendMessage({ action: "goHome" });
  }
}

// Перехват кликов на ссылки /shorts/ до обработчиков YouTube
document.addEventListener(
  "click",
  (e) => {
    if (!enabled) return;
    const a = e.target.closest("a");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (href.startsWith("/shorts") || href.includes("youtube.com/shorts")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      chrome.runtime.sendMessage({ action: "goHome" });
    }
  },
  true
);

// Перехват pushState
const _push = history.pushState.bind(history);
history.pushState = function (...args) {
  const url = args[2] ? String(args[2]) : "";
  if (enabled && url.includes("/shorts")) {
    chrome.runtime.sendMessage({ action: "goHome" });
    return;
  }
  _push(...args);
};

document.addEventListener("yt-navigate-finish", () => {
  if (!enabled) return;
  checkUrl();
  setTimeout(hideShorts, 300);
});
document.addEventListener("yt-page-data-updated", checkUrl);

function hideShorts() {
  if (!enabled) return;

  // Полки Shorts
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

new MutationObserver(() => { if (enabled) hideShorts(); }).observe(
  document.documentElement,
  { childList: true, subtree: true }
);

[300, 800, 2000].forEach((ms) => setTimeout(() => { if (enabled) hideShorts(); }, ms));
