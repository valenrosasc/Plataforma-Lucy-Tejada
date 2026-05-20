(function () {
  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  function toast(message, type) {
    if (window.LucyUI && window.LucyUI.toast) {
      window.LucyUI.toast(message, type);
      return;
    }
    const node = document.createElement("div");
    node.textContent = message;
    node.style.cssText =
      "position:fixed;right:18px;bottom:18px;z-index:9999;background:#1b1c1c;color:white;padding:12px 16px;border-radius:8px;font:14px Inter,Arial,sans-serif;box-shadow:0 12px 35px rgba(0,0,0,.22)";
    document.body.appendChild(node);
    setTimeout(() => node.remove(), 2600);
  }

  function pageName() {
    return window.location.pathname.replace(/\\/g, "/").split("/").pop() || "index.html";
  }

  function folderName() {
    const parts = window.location.pathname.replace(/\\/g, "/").split("/");
    return parts.length > 1 ? parts[parts.length - 2] : "";
  }

  function isRoleFolder(folder) {
    return ["administrativo", "profesores", "estudiantes"].includes(folder);
  }

  function requiredRole(folder) {
    if (folder === "administrativo") return "admin";
    if (folder === "profesores") return "profesor";
    if (folder === "estudiantes") return "estudiante";
    return "";
  }

  function goTo(url) {
    window.location.href = url;
  }

  function injectLoginShortcuts(form) {
    if (document.querySelector("[data-access-shortcuts]")) return;
    const wrapper = document.createElement("div");
    wrapper.dataset.accessShortcuts = "true";
    wrapper.className = "mt-lg grid grid-cols-1 sm:grid-cols-3 gap-sm";
    wrapper.innerHTML = `
      <button type="button" class="access-login-role border border-stone-300 px-3 py-2 rounded-lg text-xs uppercase tracking-widest hover:border-[#E2725B]" data-email="administracion@lucytejada.edu.co">Administración</button>
      <button type="button" class="access-login-role border border-stone-300 px-3 py-2 rounded-lg text-xs uppercase tracking-widest hover:border-[#E2725B]" data-email="profesor@lucytejada.edu.co">Profesor</button>
      <button type="button" class="access-login-role border border-stone-300 px-3 py-2 rounded-lg text-xs uppercase tracking-widest hover:border-[#E2725B]" data-email="estudiante@lucytejada.edu.co">Estudiante</button>
      <p class="sm:col-span-3 text-center text-xs text-stone-500 mt-1">Seleccione un perfil de acceso</p>
    `;
    form.insertAdjacentElement("afterend", wrapper);
    function generatedAccessCode() {
      if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
      }
      return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }

    wrapper.querySelectorAll(".access-login-role").forEach((button) => {
      button.addEventListener("click", () => {
        const email = document.querySelector("#email");
        const password = document.querySelector("#password");
        if (email) email.value = button.dataset.email;
        if (password) password.value = generatedAccessCode();
        form.requestSubmit();
      });
    });
  }

  function attachLogin() {
    if (pageName() !== "login.html") return;
    const form = document.querySelector("form");
    if (!form) return;
    injectLoginShortcuts(form);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = document.querySelector("#email")?.value || "";
      const password = document.querySelector("#password")?.value || "";
      const result = window.LucyApp.login(email, password);
      if (!result.ok) {
        toast(result.message, "error");
        return;
      }
      toast(`Entrando como ${result.user.name}.`, "success");
      setTimeout(() => goTo(window.LucyApp.roleHome(result.user.role)), 350);
    });
  }

  function attachRegister() {
    if (pageName() !== "register.html") return;
    const form = document.querySelector("form");
    if (!form) return;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const password = document.querySelector("#password")?.value || "";
      const confirmPassword = document.querySelector("#confirmPassword")?.value || "";
      if (password !== confirmPassword) {
        toast("Las contraseñas no coinciden.", "error");
        return;
      }
      const result = window.LucyApp.registerStudent({
        name: document.querySelector("#fullName")?.value,
        email: document.querySelector("#email")?.value,
        age: document.querySelector("#age")?.value,
        password,
        interest: document.querySelector('input[name="interest"]:checked')?.value || "musica",
      });
      if (!result.ok) {
        toast(result.message, "error");
        return;
      }
      toast("Registro creado. Entrando al portal de estudiante.", "success");
      setTimeout(() => goTo(window.LucyApp.roleHome("estudiante")), 450);
    });
  }

  function protectRoutes() {
    const folder = folderName();
    if (!isRoleFolder(folder)) return;

    const role = requiredRole(folder);
    const user = window.LucyApp.currentUser();
    const root = window.LucyApp.pathRoot();
    if (!user) {
      goTo(`${root}login.html`);
      return;
    }
    if (user.role !== role) {
      goTo(window.LucyApp.roleHome(user.role));
    }
  }

  function attachLandingCtas() {
    if (isRoleFolder(folderName()) || pageName() !== "index.html") return;
    const labels = ["Inscríbete ahora", "Empezar Inscripción"];
    document.querySelectorAll("button").forEach((button) => {
      const text = button.textContent.replace(/\s+/g, " ").trim();
      if (labels.some((label) => text.includes(label))) {
        button.addEventListener("click", () => goTo("./register.html"));
      }
    });
  }

  function injectSessionBar() {
    const folder = folderName();
    if (!isRoleFolder(folder) || document.querySelector("[data-session-bar]")) return;
    const user = window.LucyApp.currentUser();
    if (!user) return;
    const bar = document.createElement("div");
    bar.dataset.sessionBar = "true";
    bar.className =
      "fixed right-4 bottom-4 z-[9998] max-w-[92vw] rounded-xl border border-stone-200 bg-white/95 shadow-2xl backdrop-blur px-4 py-3 flex flex-wrap items-center gap-3 text-sm";
    bar.innerHTML = `
      <div>
        <strong class="text-stone-900">${user.role}</strong>
        <span class="text-stone-500"> · ${user.name}</span>
      </div>
      <button type="button" data-platform-logout class="rounded-lg bg-[#9f402d] px-3 py-2 text-xs uppercase tracking-widest text-white hover:bg-[#b32a13]">Salir</button>
    `;
    document.body.appendChild(bar);
  }

  function attachGlobalActions() {
    document.addEventListener("click", (event) => {
      const reset = event.target.closest("[data-platform-reset]");
      if (reset) {
        window.LucyApp.resetState();
        toast("Datos restablecidos.", "success");
        setTimeout(() => window.location.reload(), 350);
        return;
      }

      const logout = event.target.closest("[data-platform-logout]");
      const iconLogout = event.target.closest('[data-icon="logout"]');
      if (logout || iconLogout) {
        window.LucyApp.clearSession();
        toast("Sesión cerrada.", "success");
        setTimeout(() => goTo(`${window.LucyApp.pathRoot()}login.html`), 350);
      }
    });
  }

  ready(() => {
    if (!window.LucyApp) return;
    window.LucyApp.loadState();
    attachLandingCtas();
    attachLogin();
    attachRegister();
    protectRoutes();
    injectSessionBar();
    attachGlobalActions();
  });
})();
