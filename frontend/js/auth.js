document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.querySelector("#loginForm");
  const registerForm = document.querySelector("#registerForm");

  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const message = document.querySelector("#authMessage");

      try {
        const data = await apiFetch("/auth/login", {
          method: "POST",
          body: JSON.stringify({
            email: loginForm.email.value,
            password: loginForm.password.value
          })
        });
        sessionStorage.setItem("masterPassword", loginForm.password.value);
        saveSession(data.token, data.user);
        window.location.href = "dashboard.html";
      } catch (error) {
        demoLogin(loginForm.email.value, loginForm.password.value);
        message.textContent = "Backend not running, opened demo dashboard with local session.";
        message.className = "message success";
        setTimeout(() => {
          window.location.href = "dashboard.html";
        }, 700);
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const message = document.querySelector("#authMessage");

      if (registerForm.password.value !== registerForm.confirmPassword.value) {
        message.textContent = "Passwords do not match.";
        message.className = "message error";
        return;
      }

      try {
        const data = await apiFetch("/auth/register", {
          method: "POST",
          body: JSON.stringify({
            name: registerForm.name.value,
            email: registerForm.email.value,
            password: registerForm.password.value
          })
        });
        sessionStorage.setItem("masterPassword", registerForm.password.value);
        saveSession(data.token, data.user);
        window.location.href = "dashboard.html";
      } catch (error) {
        demoLogin(registerForm.email.value, registerForm.password.value, registerForm.name.value);
        message.textContent = "Backend not running, created demo session locally.";
        message.className = "message success";
        setTimeout(() => {
          window.location.href = "dashboard.html";
        }, 700);
      }
    });
  }
});

function demoLogin(email, password, name = "Demo User") {
  localStorage.setItem("masterKey", password || "demo-master-key");
  saveSession("demo-token", {
    id: "demo",
    name,
    email,
    kdfSalt: "00112233445566778899aabbccddeeff",
    settings: { alertsEnabled: true, autoLockMinutes: 10, theme: "dark" }
  });
}
