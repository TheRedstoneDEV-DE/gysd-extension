browser.action.onClicked.addListener(async (tab) => {
  browser.tabs.sendMessage(tab.id, { showNotification: true });
});

let updates_registered = false;

browser.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name.startsWith("M")) {
    notifyActiveTab("Mission \"" + alarm.name.replace("M","") + "\" starts now!");
  }
  if (alarm.name.startsWith("H")) {
    notifyActiveTab("Your Habit \"" + alarm.name.replace("H","") + "\" has not been checked yet!");
  }
  if (alarm.name.startsWith("Q")) {
    notifyActiveTab("Hey! Didn't you want to \"" + alarm.name.replace("Q","") + "\" ?");
  }
});


async function notifyActiveTab(msg) {
  const tabs = await browser.tabs.query({ active: true, currentWindow: true });

  if (!tabs.length) return;

  browser.tabs.sendMessage(tabs[0].id,{showNotification: true, content: msg});
}

async function update_timers(){
  const storage = await browser.storage.local.get("gysd_data");
  const data = storage.gysd_data;

  browser.alarms.clearAll();

  for (mission of data.missions) {
    if (mission.time>Date.now()) {
      const delay = mission.time - Date.now();
      browser.alarms.create("M"+mission.name,{delayInMinutes: delay / 60000})
      console.log("scheduled timer for a Mission!");
    }
  }
  for (quick of data.quicks) {
    const time = quick.added_timestamp + quick.reminder * 60000 
    if (time > Date.now()) {
      const delay = time - Date.now();
      browser.alarms.create("Q"+quick.name,{delayInMinutes: delay / 60000})
      console.log("scheduled timer for a Quick!");
    }
  }
  for (habit of data.habits) {
    if (habit.nag_time > Date.now()) {
      const delay = habit.nag_time * 1000 - Date.now();
      browser.alarms.create("H"+habit.name,{delayInMinutes: delay / 60000})
      console.log("scheduled timer for a Quick!");     
    }
  }
}

async function get_data(gysd_instance) {
  var response = await fetch(gysd_instance + "/api/user/data",{method: "GET"});
  console.log("Getting data...")
  if (response.status == 200) {
    console.log("Got data!")
    var body = await response.json();
    await browser.storage.local.set({gysd_data: body})
  }
  update_timers();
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
