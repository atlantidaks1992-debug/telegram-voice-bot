chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.action === "goHome" && sender.tab && sender.tab.id) {
    // Проверяем что блокировка включена перед редиректом
    chrome.storage.sync.get({ enabled: true }, ({ enabled }) => {
      if (enabled) {
        chrome.tabs.update(sender.tab.id, { url: "https://www.youtube.com/" });
      }
    });
  }
});
