/**
 * Admin Header Dropdown
 * Añade un dropdown al área del usuario en el header
 * con opciones específicas según el rol (super-admin)
 */

(function () {
  "use strict";

  /**
   * Decodifica el payload de un JWT sin verificar la firma
   */
  function decodeJWT(token) {
    try {
      if (!token) return null;
      const parts = token.split(".");
      if (parts.length !== 3) return null;
      const payload = parts[1];
      const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error("Error decodificando JWT:", error);
      return null;
    }
  }

  /**
   * Verifica si el usuario actual es super-administrador
   */
  function isSuperAdmin() {
    const token = localStorage.getItem("razoconnect_admin_token");
    if (!token) return false;

    const payload = decodeJWT(token);
    if (!payload) return false;

    // Verificar en el array de roles
    if (Array.isArray(payload.roles)) {
      return payload.roles.some(
        (role) =>
          role &&
          (role.toLowerCase() === "superadmin" ||
            role.toLowerCase() === "super-admin")
      );
    }

    // Verificar el campo 'rol' individual
    if (payload.rol) {
      return (
        payload.rol.toLowerCase() === "superadmin" ||
        payload.rol.toLowerCase() === "super-admin"
      );
    }

    return false;
  }

  /**
   * Crea el HTML del dropdown
   */
  function createDropdownMenu() {
    const menu = document.createElement("div");
    menu.className = "admin-user-dropdown";
    menu.id = "adminUserDropdown";
    menu.style.display = "none";

    let menuItems = "";

    // Opciones comunes para todos
    menuItems += `
      <a href="/staff/notificaciones.html" class="admin-dropdown-item">
        <span class="admin-dropdown-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"> <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /> <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /> </svg></span>
        <span>Notificaciones</span>
      </a>
      <div class="admin-dropdown-divider"></div>
    `;

    // Si es super-admin, agregar opción de crear administrador
    if (isSuperAdmin()) {
      menuItems += `
        <a href="/admin/nuevo-admin.html" class="admin-dropdown-item">
          <span class="admin-dropdown-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"> <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /> <circle cx="12" cy="7" r="4" /> </svg></span>
          <span>Agregar Admin</span>
        </a>
        <div class="admin-dropdown-divider"></div>
      `;
    }

    menuItems += `
      <button class="admin-dropdown-item" id="dropdownLogout">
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
    const dropdown = document.getElementById("adminUserDropdown");
    if (!dropdown) return;

    const isVisible = dropdown.style.display === "block";
    dropdown.style.display = isVisible ? "none" : "block";
  }

  /**
   * Cierra el dropdown cuando se hace clic fuera
   */
  function handleClickOutside(event) {
    const userInfo = document.querySelector(".admin-user-info");
    const dropdown = document.getElementById("adminUserDropdown");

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
   * Maneja el logout
   */
  async function handleLogout() {
    try {
      // Usar AuthManager.logout si está disponible
      if (typeof window.AuthManager !== 'undefined' && typeof AuthManager.logout === 'function') {
        await AuthManager.logout('admin');
      }
      
      // Limpiar todos los tokens manualmente (legacy + nuevos)
      const keysToRemove = [
        'razoconnect_admin_token',
        'razoconnect_admin',
        'razoconnect_admin_access_token',
        'razoconnect_admin_refresh_token',
        'razoconnect_token',
        'razoconnect_user',
        'razoconnect_access_token',
        'razoconnect_refresh_token',
        'razoconnect_agent_token',
        'razoconnect_agent',
        'razoconnect_agent_access_token',
        'razoconnect_agent_refresh_token',
      ];
      
      keysToRemove.forEach(key => {
        try {
          localStorage.removeItem(key);
        } catch (err) {
          console.error(`Error removing ${key}:`, err);
        }
      });
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
    
    window.location.href = "/auth/login.html";
  }

  /**
   * Inicializa el dropdown
   */
  function init() {
    // Si la página ya usa (o fue migrada a) header compartido, no inicializar dropdown legacy
    const path = (window.location.pathname || "").toLowerCase();
    if (
      document.getElementById("admin-header-container") ||
      document.getElementById("userDropdownMenu") ||
      path.startsWith("/admin")
    ) {
      return;
    }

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
      const logoutBtn = document.getElementById("dropdownLogout");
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
