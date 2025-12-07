let test_btn = document.getElementById("test");
let login_btn = document.getElementById("login");
test_btn.onclick=test;
login_btn.onclick=login;

let instance_field = document.getElementById("instance");
let username_field = document.getElementById("username");
let password_field = document.getElementById("password");

let login_element = document.getElementById("login_panel");
document.body.onload=check_login

async function register_event() {
  browser.runtime.sendMessage({
    type: "loggedIn"
  });
}


async function check_login() {
  var lookup_result = await browser.storage.local.get("gysd_instance");
  var gysd_instance = lookup_result.gysd_instance;
  if (typeof gysd_instance != 'undefined') {
    instance_field.value=gysd_instance;
    console.log("Found instance in Local Storage, trying if I am login...")
    var response = await fetch(gysd_instance + "/api/user/login", {
      method: "GET"
    });
    if (response.status == 200){
      login_element.style.display = "none";
      document.body.innerHTML = "Logged in!";
      register_event();
    }
  }
}

async function login() {
  console.log(instance_field.value);
  browser.storage.local.set({gysd_instance: instance_field.value});
  let response = await fetch(instance_field.value + "/api/user/login", {
    method: "POST",
    body: JSON.stringify({
      username: username_field.value,
      password: password_field.value
    }),
    headers: {
      "Content-type": "application/json; charset=UTF-8"
    }
  });
  if (response.status == 200) {
    login_element.style.display = "none";
    document.body.innerHTML = "Logged in!";
  }
  register_event();
}

async function getCurrentTab() {
  let tabs = await browser.tabs.query({ active: true, currentWindow: true });
  return tabs[0];
}

async function test() {
  const tab = await getCurrentTab();
  browser.tabs.sendMessage(tab.id, { showNotification: true, content: "Test Complete!"});
}
