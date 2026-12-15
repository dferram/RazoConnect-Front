/**
 * ADMIN AUTH GUARD
 * Protege las páginas de administrador.
 * La sesión vive en cookie httpOnly — se verifica contra el servidor
 * (/api/admin/verify). El acceso real lo controla el backend; este
 * guard es UX (redirigir rápido al login cuando no hay sesión).
 */

(function () {
  "use strict";

  // Global flag para indicar que la verificación de auth está en progreso
  window.adminAuthVerifying = true;
  window.adminAuthVerified = false;

  // Aliases legacy para evitar crashes si se removieron IDs del navbar en alguna pantalla.
  (function ensureLegacyHeaderAliases() {
    try {
      if (document.getElementById("adminHeaderLegacyAliases")) return;

      const wrapper = document.createElement("div");
      wrapper.id = "adminHeaderLegacyAliases";
      wrapper.style.display = "none";
      wrapper.innerHTML = `
        <span id="adminHeaderTitle"></span>
        <span id="admin-name"></span>
        <span id="userName"></span>
        <span id="userRole"></span>
        <span id="userAvatar"></span>
      `;

      (document.head || document.documentElement).appendChild(wrapper);
    } catch (e) {
      // ignore
    }
  })();

  function limpiarSesionLocal() {
    localStorage.removeItem("razoconnect_admin_token");
    localStorage.removeItem("razoconnect_admin_access_token");
    localStorage.removeItem("razoconnect_admin_refresh_token");
    localStorage.removeItem("razoconnect_admin");
  }

  function irALogin() {
    limpiarSesionLocal();
    window.location.replace("/auth/login.html");
  }

  // Verificación con el servidor (cookie httpOnly viaja con credentials:'include').
  async function verificarSesion() {
    const apiBaseUrl = window.API_BASE_URL || `${window.location.origin}/api`;
    try {
      const response = await fetch(`${apiBaseUrl}/admin/verify`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        const status = response.status;
        if (status === 401 || status === 403 || !data.success) {
          console.warn("[AUTH-GUARD] Sesión inválida o expirada. Redirigiendo a login.");
          irALogin();
          return;
        }
      }

      const usuario = (data.data && (data.data.usuario || data.data.admin)) || null;

      // Cambio de contraseña obligatorio pendiente
      if (usuario && usuario.debeCambiarClave === true) {
        window.location.replace("/auth/cambiar-clave.html");
        return;
      }

      if (usuario) {
        localStorage.setItem("razoconnect_admin", JSON.stringify(usuario));
      }

      window.adminAuthVerified = true;
      window.adminAuthVerifying = false;
    } catch (error) {
      // Error de red — no expulsar (las llamadas API fallarán por su cuenta
      // y el 401 handler redirige si hace falta).
      console.warn("[AUTH-GUARD] Error de red al verificar sesión.", error);
      window.adminAuthVerified = true;
      window.adminAuthVerifying = false;
    }
  }

  window.addEventListener("pageshow", function (event) {
    if (event.persisted) verificarSesion();
  });

  verificarSesion();
})();

// Global function for admin auth check (used by page scripts)
const requireAdminAuth = () => {
  if (!localStorage.getItem("razoconnect_admin")) {
    window.location.replace("/auth/login.html");
    return false;
  }
  return true;
};

// Global function to get the current admin token (marker — el real viaja en cookie)
window.getEffectiveToken = function () {
  return localStorage.getItem("razoconnect_admin_token") || "cookie-session";
};
