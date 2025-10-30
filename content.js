chrome.runtime.onMessage.addListener((message) => {
  if (!message.status) return;

  let existingIndicator = document.getElementById("octoguard-indicator");
  if (existingIndicator) existingIndicator.remove();

  const indicator = document.createElement("div");
  indicator.id = "octoguard-indicator";

  let color = "#00FF88"; // safe
  let text = "Safe";
  if (message.status === "moderate") {
    color = "#FFD700";
    text = "Moderate";
  } else if (message.status === "unsafe") {
    color = "#FF3B30";
    text = "Unsafe";
  }

  indicator.style.cssText = `
    position: fixed;
    top: 8px;
    right: 10px;
    background: rgba(0,0,0,0.6);
    color: ${color};
    font-size: 12px;
    font-weight: 600;
    padding: 4px 8px;
    border-radius: 10px;
    z-index: 999999;
    display: flex;
    align-items: center;
    gap: 6px;
  `;

  const bullet = document.createElement("span");
  bullet.style.cssText = `
    display: inline-block;
    width: 8px;
    height: 8px;
    background: ${color};
    border-radius: 50%;
  `;

  const label = document.createElement("span");
  label.textContent = text;

  indicator.appendChild(bullet);
  indicator.appendChild(label);
  document.body.appendChild(indicator);

  setTimeout(() => indicator.remove(), 5000);
});




