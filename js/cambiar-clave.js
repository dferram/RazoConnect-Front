/**
 * CAMBIAR CLAVE — página obligatoria cuando el staff tiene
 * debe_cambiar_clave = true (post-migración o clave temporal).
 * POST /api/admin/cambiar-clave {actual, nueva} — autenticado por cookie.
 */

function showAlert(message, type = "error") {
  const alertDiv = document.getElementById("alert");
  alertDiv.className = `alert alert-${type}`;
  alertDiv.textContent = message;
  alertDiv.style.display = "block";

  setTimeout(() => {
    alertDiv.style.display = "none";
  }, 5000);
}

function fieldError(id, msg) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = msg || "";
    el.classList.toggle("show", !!msg);
  }
}

async function handleSubmit(e) {
  e.preventDefault();

  const actual = document.getElementById("actual").value;
  const nueva = document.getElementById("nueva").value;
  const confirmar = document.getElementById("confirmar").value;
  const submitBtn = document.getElementById("submitBtn");
  const btnText = document.getElementById("btnText");
  const btnSpinner = document.getElementById("btnSpinner");

  fieldError("actualError", "");
  fieldError("nuevaError", "");
  fieldError("confirmarError", "");

  let hasError = false;
  if (!actual) {
    fieldError("actualError", "Ingresa tu contraseña actual");
    hasError = true;
  }
  if (nueva.length < 10) {
    fieldError("nuevaError", "Mínimo 10 caracteres");
    hasError = true;
  }
  if (nueva !== confirmar) {
    fieldError("confirmarError", "Las contraseñas no coinciden");
    hasError = true;
  }
  if (hasError) return;

  submitBtn.disabled = true;
  btnText.style.display = "none";
  btnSpinner.style.display = "block";

  try {
    const response = await fetch("/api/admin/cambiar-clave", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ actual, nueva }),
    });
    const data = await response.json().catch(() => ({}));

    if (response.ok && data.success) {
      // Actualizar el perfil local y volver a entrar (el cambio revocó el pase).
      const adminData = JSON.parse(localStorage.getItem("razoconnect_admin") || "{}");
      adminData.debeCambiarClave = false;
      localStorage.setItem("razoconnect_admin", JSON.stringify(adminData));

      if (typeof Swal !== "undefined" && Swal && typeof Swal.fire === "function") {
        await Swal.fire({
          icon: "success",
          title: "Contraseña actualizada",
          text: "Inicia sesión nuevamente con tu nueva contraseña.",
          confirmButtonText: "Ir al Login",
          confirmButtonColor: "#F97316",
          allowOutsideClick: false,
        });
      }
      window.location.href = "/auth/login.html";
    } else {
      showAlert(data.error || data.message || "No se pudo cambiar la contraseña.");
      if (response.status === 401) {
        setTimeout(() => window.location.replace("/auth/login.html"), 1500);
      }
    }
  } catch (error) {
    console.error("Error al cambiar contraseña:", error);
    showAlert("Error al conectar con el servidor. Intenta nuevamente.");
  } finally {
    submitBtn.disabled = false;
    btnText.style.display = "inline";
    btnSpinner.style.display = "none";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("cambiarClaveForm");
  if (form) form.addEventListener("submit", handleSubmit);
});
