chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "BUGLOOM_START") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tabId = tabs[0]?.id;
      if (!tabId) return;
      chrome.scripting.executeScript({
        target: { tabId },
        func: (endpoint, sdkKey) => {
          console.info("[Bugloom Companion] Capture armed for", window.location.href, {
            endpoint,
            hasKey: Boolean(sdkKey),
          });
        },
        args: [msg.endpoint, msg.sdkKey],
      });
    });
  }
});
