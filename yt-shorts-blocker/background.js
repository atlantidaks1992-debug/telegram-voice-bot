chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.action === "goHome" && sender.tab && sender.tab.id) {
    chrome.tabs.update(sender.tab.id, { url: "https://www.youtube.com/" });
  }
});
