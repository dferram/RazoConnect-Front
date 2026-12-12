/**
 * Agente Header Dropdown
 * Añade un dropdown al área del usuario en el header del agente
 * con opciones para navegar y cerrar sesión
 */

(function () {
  "use strict";

  /**
   * Crea el HTML del dropdown para agentes
   */
  function createDropdownMenu() {
    const menu = document.createElement("div");
    menu.className = "admin-user-dropdown";
    menu.id = "agenteUserDropdown";
    menu.style.display = "none";

    const menuItems = `
      <a href="/agente/dashboard.html" class="admin-dropdown-item">
        <span class="admin-dropdown-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"> <path d="M3 3v16a2 2 0 0 0 2 2h16" /> <path d="M18 17V9" /> <path d="M13 17V5" /> <path d="M8 17v-3" /> </svg></span>
        <span>Dashboard</span>
      </a>
      <a href="/agente/cartera.html" class="admin-dropdown-item">
        <span class="admin-dropdown-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"> <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <circle cx="9" cy="7" r="4" /> <path d="M22 21v-2a4 4 0 0 0-3-3.87" /> <path d="M16 3.13a4 4 0 0 1 0 7.75" /> </svg></span>
        <span>Mi cartera</span>
      </a>
      <a href="/agente/pedidos.html" class="admin-dropdown-item">
        <span class="admin-dropdown-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"> <path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" /> <path d="M12 22V12" /> <path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7" /> <path d="m7.5 4.27 9 5.15" /> </svg></span>
        <span>Mis pedidos</span>
      </a>
      <a href="/agente/comisiones.html" class="admin-dropdown-item">
        <span class="admin-dropdown-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"> <circle cx="8" cy="8" r="6" /> <path d="M18.09 10.37A6 6 0 1 1 10.34 18" /> <path d="M7 6h1v4" /> <path d="m16.71 13.88.7.71-2.82 2.82" /> </svg></span>
        <span>Mis comisiones</span>
      </a>
      <a href="/staff/notificaciones.html" class="admin-dropdown-item">
        <span class="admin-dropdown-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"> <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /> <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /> </svg></span>
        <span>Notificaciones</span>
      </a>
      <div class="admin-dropdown-divider"></div>
      <button class="admin-dropdown-item" id="dropdownLogoutAgente">
        <span class="admin-dropdown-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"> <path d="M13 4h3a2 2 0 0 1 2 2v14" /> <path d="M2 20h3" /> <path d="M13 20h9" /> <path d="M10 12v.01" /> <path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z" /> </svg></span>
        <span>Cerrar sesión</span>
      </button>
    `;

    menu.innerHTML = menuItems;
    return menu;
  }

  /**
   * Maneja el toggle del dropdown
   */
  function toggleDropdown() {
    const dropdown = document.getElementById("agenteUserDropdown");
    if (!dropdown) return;

    const isVisible = dropdown.style.display === "block";
    dropdown.style.display = isVisible ? "none" : "block";
  }

  /**
   * Cierra el dropdown cuando se hace clic fuera
   */
  function handleClickOutside(event) {
    const userInfo = document.querySelector(".admin-user-info");
    const dropdown = document.getElementById("agenteUserDropdown");

    if (
      dropdown &&
      userInfo &&
      !userInfo.contains(event.target) &&
      !dropdown.contains(event.target)
    ) {
      dropdown.style.display = "none";
    }
  }

  /**
   * Maneja el logout del agente
   */
  function handleLogout() {
    try {
      // Logout explícito - limpiar tokens de agente
      localStorage.removeItem("razoconnect_agent_token");
      localStorage.removeItem("razoconnect_agent");
      // MISIÓN 4: NO usar sessionStorage
    } catch (error) {
      console.error("Error limpiando sesión de agente:", error);
    }

    window.location.href = "/auth/login.html";
  }

  /**
   * Inicializa el dropdown
   */
  function init() {
    // Esperar a que el DOM y el sidebar estén cargados
    setTimeout(() => {
      const userInfo = document.querySelector(".admin-user-info");

      if (!userInfo) {
        return;
      }

      // Hacer que el área del usuario sea clickeable
      userInfo.style.cursor = "pointer";
      userInfo.style.position = "relative";

      // Crear y añadir el dropdown
      const dropdown = createDropdownMenu();
      userInfo.appendChild(dropdown);

      // Event listener para toggle
      userInfo.addEventListener("click", (e) => {
        // Solo toggle si no se hizo clic en el dropdown mismo
        if (!e.target.closest(".admin-user-dropdown")) {
          toggleDropdown();
        }
      });

      // Event listener para cerrar al hacer clic fuera
      document.addEventListener("click", handleClickOutside);

      // Event listener para el botón de logout del dropdown
      const logoutBtn = document.getElementById("dropdownLogoutAgente");
      if (logoutBtn) {
        logoutBtn.addEventListener("click", handleLogout);
      }
    }, 500); // Dar tiempo a que se cargue el sidebar
  }

  // Inicializar cuando el DOM esté listo
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
