/**
 * AGENT AUTH GUARD
 * Protege las páginas de agente (dashboard, cartera, pedidos, comisiones)
 * La sesión vive en cookie httpOnly — se verifica contra el servidor.
 */

(function () {
  "use strict";

  function limpiarSesionLocal() {
    localStorage.removeItem("razoconnect_agent_token");
    localStorage.removeItem("razoconnect_agent_access_token");
    localStorage.removeItem("razoconnect_agent_refresh_token");
    localStorage.removeItem("razoconnect_agent");
    // El agente del backoffice entra por /api/admin/login (cookie razo_admin)
    localStorage.removeItem("razoconnect_admin_token");
    localStorage.removeItem("razoconnect_admin");
  }

  async function verificarSesion() {
    try {
      // 1) El agente del staff usa la sesión de equipo (cookie razo_admin)
      const resAdmin = await fetch("/api/admin/verify", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      const dataAdmin = await resAdmin.json().catch(() => ({}));

      if (resAdmin.ok && dataAdmin.success) {
        const usuario = (dataAdmin.data && dataAdmin.data.usuario) || null;
        if (usuario && usuario.debeCambiarClave === true) {
          window.location.replace("/auth/cambiar-clave.html");
          return;
        }
        return; // sesión válida
      }

      // 2) Agente que entró por /api/login (cookie razo_client)
      const resCliente = await fetch("/api/clientes/verify", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      const dataCliente = await resCliente.json().catch(() => ({}));

      if (resCliente.ok && dataCliente.success) {
        return; // sesión válida
      }

      limpiarSesionLocal();
      window.location.replace("/auth/login.html");
    } catch (error) {
      // Error de red — no expulsar.
      console.warn("Error de red al verificar sesión de agente.", error);
    }
  }

  window.addEventListener("pageshow", function (event) {
    if (event.persisted) verificarSesion();
  });

  verificarSesion();
})();

// Helper function to clear auth
const clearAgentAuth = () => {
  localStorage.removeItem("razoconnect_agent_token");
  localStorage.removeItem("razoconnect_agent");
};

// Global function for agent auth check (used by page scripts)
const requireAgentAuth = () => {
  if (!localStorage.getItem("razoconnect_agent") && !localStorage.getItem("razoconnect_admin")) {
    window.location.replace("/auth/login.html");
    return false;
  }
  return true;
};
