chrome.runtime.onMessage.addListener((msg) => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tabId = tabs[0]?.id;
    if (!tabId) return;

    if (msg.type === "BUGLOOM_START") {
      chrome.scripting.executeScript({
        target: { tabId },
        files: ["content.js"],
      });
    } else if (msg.type === "BUGLOOM_STOP") {
      chrome.scripting.executeScript({
        target: { tabId },
        func: (endpoint, sdkKey) => {
          if (typeof window.__bugloomExtFlush === "function") {
            return window.__bugloomExtFlush(endpoint, sdkKey);
          }
          return { sent: 0 };
        },
        args: [msg.endpoint, msg.sdkKey],
      });
    }
  });
});
