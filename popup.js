(() => {
  const card = document.getElementById("popup-card");
  const toggleBtn = document.getElementById("toggle-switch");
  const statusPillText = document.getElementById("status-pill-text");
  const controlDesc = document.getElementById("control-desc");
  const charmPreview = document.getElementById("charm-preview");
  const tabNote = document.getElementById("tab-note");
  const tabNoteText = document.getElementById("tab-note-text");

  const charmSources = ["charm.png", "charm.svg", "charm.webp", "charm.jpg"];
  let charmIndex = 0;

  charmPreview.addEventListener("error", () => {
    charmIndex += 1;
    if (charmIndex < charmSources.length) {
      charmPreview.src = charmSources[charmIndex];
    }
  });

  let currentEnabled = true;

  function applyUI(enabled) {
    currentEnabled = Boolean(enabled);
    card.dataset.state = currentEnabled ? "on" : "off";
    toggleBtn.setAttribute("aria-checked", currentEnabled ? "true" : "false");
    statusPillText.textContent = currentEnabled ? "ON" : "OFF";
    controlDesc.textContent = currentEnabled
      ? "Visible at top-left of pages"
      : "Hidden across all open tabs";
  }

  async function ensureInjectedOnActiveTab() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id || !tab.url || !/^https?:\/\//i.test(tab.url)) return;
      if (tab.url.startsWith("https://chromewebstore.google.com/")) return;

      await chrome.scripting.insertCSS({
        target: { tabId: tab.id },
        files: ["styles.css"]
      });
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"]
      });
    } catch {
      // Ignore restricted or unloaded tabs
    }
  }

  async function updateTabHint() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const url = tab?.url || "";
      const isSupported =
        /^https?:\/\//i.test(url) && !url.startsWith("https://chromewebstore.google.com/");

      if (isSupported) {
        tabNote.classList.remove("is-restricted");
        tabNoteText.textContent = "Touch or drag the pendant on the page";
      } else {
        tabNote.classList.add("is-restricted");
        tabNoteText.textContent = "Unavailable on browser system pages";
      }
    } catch {
      tabNote.classList.remove("is-restricted");
    }
  }

  chrome.storage.local.get("pendantEnabled", (result = {}) => {
    const enabled = result.pendantEnabled === undefined ? true : Boolean(result.pendantEnabled);
    applyUI(enabled);
  });

  toggleBtn.addEventListener("click", async () => {
    const nextState = !currentEnabled;
    applyUI(nextState);
    await chrome.storage.local.set({ pendantEnabled: nextState });
    if (nextState) {
      await ensureInjectedOnActiveTab();
    }
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local" && changes.pendantEnabled) {
      applyUI(changes.pendantEnabled.newValue);
    }
  });

  updateTabHint();
})();
