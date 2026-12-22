// Bugloom Companion Content Recorder (injected into active tab when user clicks Start)
(() => {
  if (window.__bugloomExtActive) return;
  window.__bugloomExtActive = true;

  const buffer = [];
  let sequence = 0;
  const sessionId = "sess_ext_" + Math.random().toString(36).slice(2, 12);

  function maskText(str) {
    return String(str || "").replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, "[REDACTED]");
  }

  function pushEvent(type, payload) {
    buffer.push({
      schemaVersion: 1,
      eventId: "evt_" + Math.random().toString(36).slice(2, 10),
      sessionId,
      sequence: sequence++,
      timestamp: Date.now(),
      type,
      url: window.location.origin + window.location.pathname,
      payload,
    });
  }

  pushEvent("session.meta", {
    userAgent: navigator.userAgent,
    viewport: { width: window.innerWidth, height: window.innerHeight },
    environment: "extension",
    sdkVersion: "0.2.0",
  });

  document.addEventListener("click", (e) => {
    const el = e.target;
    if (!el || !el.tagName) return;
    const isInput = el.tagName === "INPUT" || el.tagName === "TEXTAREA";
    pushEvent("interaction.click", {
      selector: el.id ? `${el.tagName.toLowerCase()}#${el.id}` : el.tagName.toLowerCase(),
      tagName: el.tagName,
      text: isInput ? "***" : (el.innerText || "").slice(0, 60),
      x: Math.round(e.clientX),
      y: Math.round(e.clientY),
    });
  });

  window.addEventListener("error", (e) => {
    pushEvent("error.exception", {
      name: e.error?.name || "Error",
      message: maskText(e.message || "Unhandled error"),
      mechanism: "onerror",
    });
  });

  window.__bugloomExtFlush = async (endpoint, sdkKey) => {
    if (!buffer.length || !sdkKey) return { sent: 0 };
    const events = buffer.splice(0, buffer.length);
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Bugloom-Key": sdkKey },
      body: JSON.stringify({
        schemaVersion: 1,
        sessionId,
        environment: "extension",
        events,
      }),
    });
    return { ok: res.ok, sent: events.length };
  };
})();
