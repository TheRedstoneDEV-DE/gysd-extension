browser.runtime.onMessage.addListener((msg) => {
  if (!msg.showNotification) return;

  // Create floating notification
  const div = document.createElement("div");
  div.textContent = "This is an in-tab notification!";
  div.style.position = "fixed";
  div.style.top = "20px";
  div.style.right = "20px";
  div.style.padding = "10px 15px";
  div.style.background = "rgba(0,0,0,0.8)";
  div.style.color = "white";
  div.style.borderRadius = "6px";
  div.style.zIndex = "999999";

  document.body.appendChild(div);

  // Auto-remove after 3 seconds
  setTimeout(() => div.remove(), 3000);
});

