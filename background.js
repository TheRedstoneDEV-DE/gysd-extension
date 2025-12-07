browser.action.onClicked.addListener(async (tab) => {
  browser.tabs.sendMessage(tab.id, { showNotification: true });
});

let updates_registered = false;

async function get_data(gysd_instance) {
  var response = await fetch(gysd_instance + "/api/user/data",{method: "GET"});
  console.log("Getting data...")
  if (response.status == 200) {
    console.log("Got data!")
    var body = await response.json();
    await browser.storage.local.set({gysd_data: body})
  }

}

browser.runtime.onMessage.addListener((msg, sender) => {
  if (msg.type === "loggedIn") {
    return (async () => {
      // await storage result
      const storage = await browser.storage.local.get("gysd_instance");
      const instance = storage.gysd_instance;
      get_data(instance);
      // create SSE connection
      if (!updates_registered) {
        const events = new EventSource(instance + "/api/update");

        events.onmessage = (e) => {
          console.log("New update:", e.data);
          get_data(instance);
        };
        updates_registered = true;
      }
    })();
  }
})
