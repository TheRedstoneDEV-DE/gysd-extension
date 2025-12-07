browser.runtime.onMessage.addListener((msg) => {
  if (!msg.showNotification) return;

  // Create floating notification
  const div = document.createElement("div");
  div.innerHTML = "Get you sh*t done <b>NOW</b>!<br><hr><b>" + msg.content;
  div.style.position = "fixed";
  div.style.top = "20px";
  div.style.right = "20px";
  div.style.padding = "10px 15px";
  div.style.background = "#444f38";
  div.style.color = "#dad7c2";
  div.style.borderRadius = "6px";
  div.style.border = "1px #dad7c2 solid";
  div.style.zIndex = "999999";
  div.onclick=() => div.remove();

  document.body.appendChild(div);
});

