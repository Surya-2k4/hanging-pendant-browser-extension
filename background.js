async function updateActionState(enabled) {
  await chrome.action.setBadgeText({ text: enabled ? "" : "OFF" });
  await chrome.action.setBadgeBackgroundColor({ color: "#555555" });
  await chrome.action.setTitle({
    title: enabled ? "Hanging Pendant: On (click to hide)" : "Hanging Pendant: Off (click to show)"
  });
}

async function injectIntoExistingTabs() {
  const tabs = await chrome.tabs.query({ url: ["http://*/*", "https://*/*"] });
  for (const tab of tabs) {
    if (!tab.id) continue;
    try {
      await chrome.scripting.insertCSS({
        target: { tabId: tab.id },
        files: ["styles.css"]
      });
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"]
      });
    } catch {
      // Ignore restricted tabs (e.g., Chrome Web Store, discarded/unloaded tabs)
    }
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  const { pendantEnabled } = await chrome.storage.local.get("pendantEnabled");
  const initialState = pendantEnabled === undefined ? true : Boolean(pendantEnabled);
  await chrome.storage.local.set({ pendantEnabled: initialState });
  await updateActionState(initialState);
  await injectIntoExistingTabs();
});

chrome.runtime.onStartup.addListener(async () => {
  const { pendantEnabled = true } = await chrome.storage.local.get("pendantEnabled");
  await updateActionState(Boolean(pendantEnabled));
});

chrome.action.onClicked.addListener(async (tab) => {
  const { pendantEnabled = true } = await chrome.storage.local.get("pendantEnabled");
  const nextState = !pendantEnabled;
  await chrome.storage.local.set({ pendantEnabled: nextState });
  await updateActionState(nextState);

  if (nextState && tab?.id && tab.url && /^https?:\/\//i.test(tab.url)) {
    try {
      await chrome.scripting.insertCSS({
        target: { tabId: tab.id },
        files: ["styles.css"]
      });
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"]
      });
    } catch {
      // Ignore restricted tabs
    }
  }
});
