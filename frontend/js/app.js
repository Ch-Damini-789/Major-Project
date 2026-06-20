const demoItems = [
  { title: "Email Account", website: "https://mail.example.com", username: "student@example.com", password: "Email@2026Strong", notes: "Primary mail account", strengthScore: 4 },
  { title: "College Portal", website: "https://college.example.com", username: "student1024", password: "Portal123", notes: "Semester login", strengthScore: 1 },
  { title: "Cloud Drive", website: "https://drive.example.com", username: "harini", password: "Drive#Safe#2026", notes: "Project documents", strengthScore: 4 }
];

function localItems() {
  return JSON.parse(localStorage.getItem("demoVaultItems") || "null") || demoItems;
}

function saveLocalItems(items) {
  localStorage.setItem("demoVaultItems", JSON.stringify(items));
}

function strengthLabel(score) {
  return ["Very Weak", "Weak", "Fair", "Strong", "Excellent"][Number(score)] || "Unknown";
}

function badgeClass(score) {
  if (score <= 1) return "weak";
  if (score === 2) return "fair";
  return "strong";
}

function clientScore(password) {
  let score = 0;
  if ((password || "").length >= 8) score++;
  if ((password || "").length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(4, score);
}

function renderStats() {
  const items = localItems();
  const total = items.length;
  const weak = items.filter((item) => Number(item.strengthScore) <= 1).length;
  const strong = items.filter((item) => Number(item.strengthScore) >= 3).length;
  const alerts = weak;

  setText("#statTotal", total);
  setText("#statWeak", weak);
  setText("#statStrong", strong);
  setText("#statAlerts", alerts);
}

function renderVaultList(selector = "#vaultList", limit) {
  const container = document.querySelector(selector);
  if (!container) return;

  const items = localItems();
  const visible = limit ? items.slice(0, limit) : items;
  container.innerHTML = "";

  visible.forEach((item, index) => {
    const score = Number(item.strengthScore || clientScore(item.password));
    const article = document.createElement("article");
    article.className = "vault-item";
    article.innerHTML = `
      <div class="item-top">
        <strong>${item.title}</strong>
        <span class="badge ${badgeClass(score)}">${strengthLabel(score)}</span>
      </div>
      <span class="muted">${item.website || "No website"} · ${item.username || "Encrypted username"}</span>
      <div class="actions">
        <a class="btn secondary" href="password-details.html?id=${index}">Details</a>
        <a class="btn secondary" href="edit-password.html?id=${index}">Edit</a>
      </div>
    `;
    container.appendChild(article);
  });
}

function setText(selector, value) {
  const node = document.querySelector(selector);
  if (node) node.textContent = value;
}

function pageInit() {
  const user = requireLogin();
  if (!user) return;
  renderStats();
  renderVaultList("#vaultList");
  renderVaultList("#recentVault", 3);
  renderAudit();
  renderAlerts();
  renderActivity();
  fillDetails();
  fillEditForm();
  fillProfile();
}

function renderAudit() {
  const list = document.querySelector("#auditList");
  if (!list) return;
  const items = [...localItems()].sort((a, b) => Number(a.strengthScore) - Number(b.strengthScore));
  list.innerHTML = "";
  items.forEach((item) => {
    const score = Number(item.strengthScore || clientScore(item.password));
    const row = document.createElement("article");
    row.className = "vault-item";
    row.innerHTML = `
      <div class="item-top">
        <strong>${item.title}</strong>
        <span class="badge ${badgeClass(score)}">${strengthLabel(score)}</span>
      </div>
      <div class="progress"><span style="width:${(score + 1) * 20}%"></span></div>
      <span class="muted">${score <= 1 ? "Use a longer unique password with symbols." : "Looks acceptable for MVP scoring."}</span>
    `;
    list.appendChild(row);
  });
}

function renderAlerts() {
  const list = document.querySelector("#alertsList");
  if (!list) return;
  const weak = localItems().filter((item) => Number(item.strengthScore) <= 1);
  list.innerHTML = weak.length ? "" : "<p class='muted'>No alerts right now.</p>";
  weak.forEach((item) => {
    const row = document.createElement("article");
    row.className = "vault-item";
    row.innerHTML = `<strong>Weak password alert</strong><span class="muted">${item.title} should be updated soon.</span>`;
    list.appendChild(row);
  });
}

function renderActivity() {
  const list = document.querySelector("#activityList");
  if (!list) return;
  const actions = ["Account login", "Vault opened", "Password audit completed", "Settings reviewed"];
  list.innerHTML = actions.map((action) => `<li><strong>${action}</strong><br><span class="muted">Today</span></li>`).join("");
}

function fillDetails() {
  const panel = document.querySelector("#detailsPanel");
  if (!panel) return;
  const id = Number(new URLSearchParams(location.search).get("id") || 0);
  const item = localItems()[id] || localItems()[0];
  const score = Number(item.strengthScore || clientScore(item.password));
  panel.innerHTML = `
    <h1>${item.title}</h1>
    <p class="lead">${item.notes || "Encrypted item details."}</p>
    <p><strong>Website:</strong> ${item.website}</p>
    <p><strong>Username:</strong> ${item.username}</p>
    <p><strong>Password:</strong> <span id="secret">********</span></p>
    <p><strong>Strength:</strong> <span class="badge ${badgeClass(score)}">${strengthLabel(score)}</span></p>
    <div class="actions">
      <button class="btn secondary" id="toggleSecret" type="button">Show Password</button>
      <a class="btn primary" href="edit-password.html?id=${id}">Edit</a>
    </div>
  `;
  document.querySelector("#toggleSecret").addEventListener("click", (event) => {
    const secret = document.querySelector("#secret");
    const hidden = secret.textContent === "********";
    secret.textContent = hidden ? item.password : "********";
    event.currentTarget.textContent = hidden ? "Hide Password" : "Show Password";
  });
}

function fillEditForm() {
  const form = document.querySelector("#editPasswordForm");
  if (!form) return;
  const id = Number(new URLSearchParams(location.search).get("id") || 0);
  const item = localItems()[id] || localItems()[0];
  form.title.value = item.title;
  form.website.value = item.website;
  form.username.value = item.username;
  form.password.value = item.password;
  form.notes.value = item.notes;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const items = localItems();
    items[id] = formToItem(form);
    saveLocalItems(items);
    setText("#formMessage", "Password updated.");
  });
}

function fillProfile() {
  const form = document.querySelector("#profileForm");
  const user = getSessionUser();
  if (!form || !user) return;
  form.name.value = user.name || "";
  form.email.value = user.email || "";
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    user.name = form.name.value;
    user.email = form.email.value;
    localStorage.setItem("vaultUser", JSON.stringify(user));
    setText("#profileMessage", "Profile saved.");
  });
}

function formToItem(form) {
  return {
    title: form.title.value,
    website: form.website.value,
    username: form.username.value,
    password: form.password.value,
    notes: form.notes.value,
    strengthScore: clientScore(form.password.value)
  };
}

document.addEventListener("DOMContentLoaded", () => {
  const protectedPage = document.body.dataset.protected === "true";
  if (protectedPage) pageInit();

  const addForm = document.querySelector("#addPasswordForm");
  if (addForm) {
    addForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const items = localItems();
      items.unshift(formToItem(addForm));
      saveLocalItems(items);
      setText("#formMessage", "Password added to vault.");
      addForm.reset();
    });
  }

  const tester = document.querySelector("#strengthTester");
  if (tester) {
    tester.addEventListener("input", () => {
      const score = clientScore(tester.value);
      setText("#strengthText", strengthLabel(score));
      const bar = document.querySelector("#strengthBar");
      if (bar) bar.style.width = `${(score + 1) * 20}%`;
    });
  }
});
