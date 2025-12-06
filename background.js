browser.action.onClicked.addListener(async (tab) => {
  browser.tabs.sendMessage(tab.id, { showNotification: true });
});

