/**
 * CLIENT AUTH GUARD
 * Protege las páginas de cliente (dashboard, perfil, etc.)
 * La sesión vive en cookie httpOnly — se verifica contra el servidor.
 */

(function () {
  "use strict";

  const getAdminData = () => {
    try {
      return JSON.parse(localStorage.getItem("razoconnect_admin") || "null");
    } catch {
      return null;
    }
  };
  const adminHasAgentRole = () => {
    const adminData = getAdminData();
    return adminData?.rol === "agente" || adminData?.esAgente === true;
  };

  function limpiarSesionLocal() {
    localStorage.removeItem("razoconnect_token");
    localStorage.removeItem("razoconnect_access_token");
    localStorage.removeItem("razoconnect_refresh_token");
    localStorage.removeItem("razoconnect_user");
  }

  function irALogin(mostrarModal) {
    limpiarSesionLocal();
    if (mostrarModal && typeof Swal !== "undefined" && Swal && typeof Swal.fire === "function") {
      Swal.fire({
        icon: "warning",
        title: "Sesión Expirada",
        text: "Tu sesión ha expirado o es inválida. Por favor, inicia sesión nuevamente.",
        confirmButtonText: "Ir al Login",
        confirmButtonColor: "#F97316",
        allowOutsideClick: false,
      }).then(() => {
        window.location.replace("/auth/login.html");
      });
    } else {
      window.location.replace("/auth/login.html");
    }
  }

  // Verificar sesión con el servidor (cookie httpOnly viaja con credentials:'include').
  fetch("/api/clientes/verify", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  })
    .then(async (response) => {
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw { status: response.status, data };
      }
      return data;
    })
    .then((data) => {
      if (!data.success) {
        throw new Error("Sesión inválida");
      }

      if (data.data && data.data.cliente) {
        localStorage.setItem("razoconnect_user", JSON.stringify(data.data.cliente));
        window.dispatchEvent(
          new CustomEvent("razoconnect:client-updated", {
            detail: data.data.cliente,
          })
        );
      }
    })
    .catch((error) => {
      // Error de red (sin status) — no expulsar; las llamadas API manejan el 401.
      if (!error || !error.status) {
        console.warn("Error de red al verificar sesión de cliente.");
        return;
      }

      console.error(" Client authentication failed:", error.status);

      // Un agente del staff no pasa verify de cliente — permitir continuar
      // si su sesión de equipo es válida (la verifica su propio guard).
      if (adminHasAgentRole() && localStorage.getItem("razoconnect_admin_token")) {
        console.warn("Admin agent sin sesión de cliente. Continuando.");
        return;
      }

      irALogin(true);
    });
})();
