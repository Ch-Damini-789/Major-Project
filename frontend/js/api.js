const API_BASE = "/api";

function getToken() {
  return localStorage.getItem("vaultToken");
}

function getSessionUser() {
  return JSON.parse(localStorage.getItem("vaultUser") || "null");
}

function saveSession(token, user) {
  localStorage.setItem("vaultToken", token);
  localStorage.setItem("vaultUser", JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem("vaultToken");
  localStorage.removeItem("vaultUser");
  localStorage.removeItem("masterKey");
}

function requireLogin() {
  if (!getToken()) {
    window.location.href = "login.html";
    return null;
  }

  const user = getSessionUser();
  document.querySelectorAll("[data-user-name]").forEach((node) => {
    node.textContent = user?.name || "User";
  });
  document.querySelectorAll("[data-user-email]").forEach((node) => {
    node.textContent = user?.email || "";
  });
  return user;
}

async function apiFetch(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

function bindLogout() {
  document.querySelectorAll("[data-logout]").forEach((button) => {
    button.addEventListener("click", () => {
      clearSession();
      window.location.href = "login.html";
    });
  });
}

document.addEventListener("DOMContentLoaded", bindLogout);
