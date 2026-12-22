const endpointInput = document.getElementById("endpoint");
const sdkKeyInput = document.getElementById("sdkKey");
const maskCheckbox = document.getElementById("maskInputs");
const toggleBtn = document.getElementById("toggleCapture");
const statusEl = document.getElementById("status");

chrome.storage.local.get(["endpoint", "sdkKey", "maskAllInputs", "recording"], (res) => {
  if (res.endpoint) endpointInput.value = res.endpoint;
  if (res.sdkKey) sdkKeyInput.value = res.sdkKey;
  if (typeof res.maskAllInputs === "boolean") maskCheckbox.checked = res.maskAllInputs;
  updateUi(Boolean(res.recording));
});

function updateUi(recording) {
  toggleBtn.textContent = recording ? "Stop & Submit Session" : "Start Session Capture";
  statusEl.textContent = recording ? "Recording active tab (inputs masked)" : "Idle — no active recording";
}

toggleBtn.addEventListener("click", async () => {
  const endpoint = endpointInput.value.trim() || "http://localhost:3000/api/v1/ingest";
  const sdkKey = sdkKeyInput.value.trim();
  const maskAllInputs = maskCheckbox.checked;

  chrome.storage.local.get(["recording"], (res) => {
    const nextRecording = !res.recording;
    chrome.storage.local.set({ endpoint, sdkKey, maskAllInputs, recording: nextRecording }, () => {
      updateUi(nextRecording);
      chrome.runtime.sendMessage({
        type: nextRecording ? "BUGLOOM_START" : "BUGLOOM_STOP",
        endpoint,
        sdkKey,
        maskAllInputs,
      });
    });
  });
});
