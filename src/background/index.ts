// ============================================================
// JobFill — Background Service Worker
// Manages storage and cross-context communication
// ============================================================

// Listen for installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    console.log("[JobFill] Extension installed. Opening setup...");
    // Could open an onboarding tab here
  }
});

// Relay messages between popup and content scripts if needed
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "GET_PROFILE") {
    chrome.storage.local.get("profile").then((data) => {
      sendResponse(data.profile || null);
    });
    return true;
  }

  if (msg.type === "SAVE_PROFILE") {
    chrome.storage.local.set({ profile: msg.profile }).then(() => {
      sendResponse({ success: true });
    });
    return true;
  }
});
