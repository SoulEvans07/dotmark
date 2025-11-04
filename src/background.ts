chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-command-palette") return;

  console.log("[Toggling command palette]");

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

  try {
    await chrome.tabs.sendMessage(tab.id, { type: "TOGGLE_PALETTE" });
  } catch (err) {
    // Content script might not be ready; try to inject (for non-matching pages)
    // try {
    //   await chrome.scripting.executeScript({
    //     target: { tabId: tab.id },
    //     files: ["src/command/main.tsx"],
    //   });
    //   await chrome.tabs.sendMessage(tab.id, { type: "TOGGLE_PALETTE" });
    // } catch (e) {}
    console.error("Failed to toggle palette:", err);
  }
});
