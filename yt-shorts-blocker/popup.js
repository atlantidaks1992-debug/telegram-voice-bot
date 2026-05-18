const toggle = document.getElementById("toggle");
const status = document.getElementById("status");

function setStatus(enabled) {
  status.innerHTML = enabled
    ? '<span style="color:#00e676">&#9679;</span> Шортсы заблокированы'
    : '<span style="color:#666">&#9679;</span> Блокировка выключена';
}

chrome.storage.sync.get({ enabled: true }, ({ enabled }) => {
  toggle.checked = enabled;
  setStatus(enabled);
});

toggle.addEventListener("change", () => {
  const enabled = toggle.checked;
  chrome.storage.sync.set({ enabled });
  setStatus(enabled);
});
