/**
 * inicio-new.js
 * Lógica completa para la página de inicio estilo Nike
 * Carrusel, Ofertas, Novedades, Contador Regresivo, Categorías
 */

(function () {
  "use strict";

  // ========================================
  // CONFIGURACIÓN Y CONSTANTES
  // ========================================
  const CONFIG = {
    flashSaleEndTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 horas desde ahora
    sliderInterval: 3000, // 3 segundos entre slides (auto-swipe para indicar más contenido)
    categorias: [
      {
        id: 1,
        nombre: "Cajas",
        emoji: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" /> <path d="M12 22V12" /> <path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7" /> <path d="m7.5 4.27 9 5.15" /></svg>',
        link: "/tienda/catalogo.html?categoria=1",
      },
      {
        id: 2,
        nombre: "Peluches",
        emoji: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"><path d="M13 16a3 3 0 0 1 2.24 5" /> <path d="M18 12h.01" /> <path d="M18 21h-8a4 4 0 0 1-4-4 7 7 0 0 1 7-7h.2L9.6 6.4a1 1 0 1 1 2.8-2.8L15.8 7h.2c3.3 0 6 2.7 6 6v1a2 2 0 0 1-2 2h-1a3 3 0 0 0-3 3" /> <path d="M20 8.54V4a2 2 0 1 0-4 0v3" /> <path d="M7.612 12.524a3 3 0 1 0-1.6 4.3" /></svg>',
        link: "/tienda/catalogo.html?categoria=2",
      },
      {
        id: 3,
        nombre: "Bolsas",
        emoji: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /> <path d="M3 6h18" /> <path d="M16 10a4 4 0 0 1-8 0" /></svg>',
        link: "/tienda/catalogo.html?categoria=3",
      },
      {
        id: 7,
        nombre: "Navidad",
        emoji: "🎄",
        link: "/tienda/catalogo.html?categoria=7",
      },
    ],
  };

  // ========================================
  // INICIALIZAR USUARIO (ESTILO SISTEMA)
  // ========================================
  function initUserInfo() {
    const user = JSON.parse(localStorage.getItem("razoconnect_user") || "{}");
    const userGreeting = document.getElementById("userGreeting");

    if (userGreeting && user && user.nombre) {
      const firstName = user.nombre.split(" ")[0];
      userGreeting.textContent = `Hola, ${firstName}`;
    }
  }

  // ========================================
  // HERO SLIDER AUTOMÁTICO
  // ========================================
  let currentSlide = 0;
  let sliderTimer = null;

  function initHeroSlider() {
    const slides = document.querySelectorAll(".hero-slide");
    const dots = document.querySelectorAll(".slider-dot");

    if (slides.length === 0) return;

    function showSlide(index) {
      // Remover active de todos
      slides.forEach((slide) => slide.classList.remove("active"));
      dots.forEach((dot) => dot.classList.remove("active"));

      // Activar el slide actual
      slides[index].classList.add("active");
      dots[index].classList.add("active");
    }

    function nextSlide() {
      currentSlide = (currentSlide + 1) % slides.length;
      showSlide(currentSlide);
    }

    // Auto-play
    function startAutoPlay() {
      stopAutoPlay();
      sliderTimer = setInterval(nextSlide, CONFIG.sliderInterval);
    }

    function stopAutoPlay() {
      if (sliderTimer) {
        clearInterval(sliderTimer);
        sliderTimer = null;
      }
    }

    // Event listeners para los dots
    dots.forEach((dot, index) => {
      dot.addEventListener("click", () => {
        currentSlide = index;
        showSlide(currentSlide);
        startAutoPlay(); // Reiniciar el timer
      });
    });

    // Pausar en hover
    const heroSlider = document.getElementById("hero-banner");
    if (heroSlider) {
      heroSlider.addEventListener("mouseenter", stopAutoPlay);
      heroSlider.addEventListener("mouseleave", startAutoPlay);
    }

    // Iniciar
    startAutoPlay();
  }

  // ========================================
  // CATEGORÍAS VISUALES
  // ========================================
  function loadCategories() {
    const grid = document.getElementById("categoriesGrid");
    if (!grid) return;

    const html = CONFIG.categorias
      .map(
        (cat) => `
      <a href="${cat.link}" class="category-card">
        <div class="category-icon-emoji">${cat.emoji}</div>
        <div class="category-name">${cat.nombre}</div>
      </a>
    `
      )
      .join("");

    grid.innerHTML = html;
  }

  // ========================================
  // CONTADOR REGRESIVO
  // ========================================
  function initCountdown() {
    const hoursEl = document.getElementById("hours");
    const minutesEl = document.getElementById("minutes");
    const secondsEl = document.getElementById("seconds");

    if (!hoursEl || !minutesEl || !secondsEl) return;

    function updateCountdown() {
      const now = new Date().getTime();
      const distance = CONFIG.flashSaleEndTime - now;

      if (distance < 0) {
        // Si el tiempo terminó, reiniciar a 24 horas
        CONFIG.flashSaleEndTime = new Date(Date.now() + 24 * 60 * 60 * 1000);
        return;
      }

      const hours = Math.floor(distance / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      hoursEl.textContent = String(hours).padStart(2, "0");
      minutesEl.textContent = String(minutes).padStart(2, "0");
      secondsEl.textContent = String(seconds).padStart(2, "0");
    }

    // Actualizar cada segundo
    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  // ========================================
  // RENDERIZAR TARJETA DE PRODUCTO
  // ========================================
  function renderProductCard(producto, type = "flash") {
    const precioBase = parseFloat(
      producto.precioDesde || producto.precioUnitario || 0
    );
    const precioOferta =
      producto.precioOferta !== null && producto.precioOferta !== undefined
        ? parseFloat(producto.precioOferta)
        : null;

    const precioMostrar =
      precioOferta !== null && !Number.isNaN(precioOferta)
        ? precioOferta
        : precioBase;
    const precioFormateado = precioMostrar.toLocaleString("es-MX", {
      style: "currency",
      currency: "MXN",
    });

    const tieneOferta =
      precioOferta !== null &&
      !Number.isNaN(precioOferta) &&
      precioBase > 0 &&
      precioOferta < precioBase;

    const descuento = tieneOferta
      ? Math.round(((precioBase - precioOferta) / precioBase) * 100)
      : 0;

    const precioOriginalHtml = tieneOferta
      ? `<span class="flash-price-original">${precioBase.toLocaleString(
          "es-MX",
          {
            style: "currency",
            currency: "MXN",
          }
        )}</span>`
      : "";

    const descuentoBadgeHtml =
      descuento > 0
        ? `<span class="flash-discount-badge">-${descuento}%</span>`
        : "";

    const badge =
      type === "flash"
        ? tieneOferta
          ? `<div class="flash-badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"> <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" /> </svg> OFERTA</div>`
          : ""
        : `<div class="new-badge">✨ NUEVO</div>`;

    const stock = producto.variantesConStock || 0;
    const imagenUrl =
      producto.imagenUrl ||
      "https://images.unsplash.com/photo-1607344645866-009c320b63e0?w=400&h=400&fit=crop";

    // Generar resumen inteligente de variantes
    const variantes = producto.variantes || [];
    const totalVariantes = producto.totalVariantes || producto.variantesConStock || variantes.length || 0;
    const coloresUnicos = producto.coloresUnicos || 0;
    const medidasUnicas = producto.medidasUnicas || 0;
    const resumenVariantes = window.VariantSummaryUtils 
      ? window.VariantSummaryUtils.generarResumenVariantes(variantes, totalVariantes, coloresUnicos, medidasUnicas)
      : null;

    const dimensionLabel =
      type === "flash"
        ? producto.varianteDimensiones ||
          (producto.varianteDestacada &&
            producto.varianteDestacada.dimensiones) ||
          producto.dimensiones ||
          null
        : null;

    if (type === "flash") {
      return `
        <a href="/tienda/producto-detalle.html?id=${
          producto.productoId
        }" class="flash-product-card">
          <div class="flash-product-image">
            <img src="${imagenUrl}" alt="${
        producto.nombreProducto
      }" loading="lazy" />
            ${badge}
          </div>
          <div class="flash-product-info">
            <h3 class="flash-product-title">${producto.nombreProducto}</h3>
            <div class="flash-price-container">
              ${precioOriginalHtml}
              <span class="flash-price-offer">${precioFormateado}</span>
              ${descuentoBadgeHtml}
            </div>
            ${
              stock > 0
                ? `<p style="color: #10b981; font-size: 0.875rem; margin-top: 0.5rem;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"> <path d="M20 6 9 17l-5-5" /> </svg> ${stock} disponibles</p>`
                : `<p style="color: #ef4444; font-size: 0.875rem; margin-top: 0.5rem;">Sin stock</p>`
            }
          </div>
        </a>
      `;
    } else {
      // Tipo "arrival"
      return `
        <a href="/tienda/producto-detalle.html?id=${
          producto.productoId
        }" class="arrival-card">
          <div class="arrival-image">
            <img src="${imagenUrl}" alt="${
        producto.nombreProducto
      }" loading="lazy" />
            ${badge}
          </div>
          <div class="arrival-info">
            <h3 class="arrival-title">${producto.nombreProducto}</h3>
            <p class="arrival-price">${precioFormateado}</p>
            <p class="arrival-details">
              ${
                producto.categoria ? producto.categoria.nombre : "Sin categoría"
              }
              ${stock > 0 ? ` • ${stock} disponibles` : " • Sin stock"}
            </p>
          </div>
        </a>
      `;
    }
  }

  // ========================================
  // CARGAR OFERTAS FLASH
  // ========================================
  async function loadFlashSales(categoryId = null) {
    const grid = document.getElementById("ofertasTrack");
    if (!grid) return;

    try {
      let url = "/api/productos?oferta=true&limit=8";
      if (categoryId) {
        url += `&categoria=${categoryId}`;
      }
      const response = await fetch(url);
      const data = await response.json();

      if (
        data.success &&
        data.data &&
        data.data.productos &&
        data.data.productos.length > 0
      ) {
        const productosRaw = data.data.productos;

        // Primero quedarnos solo con productos que, a nivel agregado, reportan oferta válida
        const productosConOferta = productosRaw.filter((producto) => {
          const base = parseFloat(
            producto.precioDesde || producto.precioUnitario || 0
          );
          const oferta =
            producto.precioOferta !== null &&
            producto.precioOferta !== undefined
              ? parseFloat(producto.precioOferta)
              : NaN;

          return (
            Number.isFinite(base) &&
            base > 0 &&
            Number.isFinite(oferta) &&
            oferta > 0 &&
            oferta < base
          );
        });

        const tarjetasVariantes = [];

        // Para cada producto con oferta, obtener sus variantes y generar una tarjeta por variante en oferta
        for (const producto of productosConOferta) {
          try {
            const detalleResp = await fetch(
              `/api/productos/${producto.productoId}`
            );
            const detalleData = await detalleResp.json();

            if (
              detalleResp.ok &&
              detalleData.success &&
              detalleData.data &&
              Array.isArray(detalleData.data.variantes)
            ) {
              const variantes = detalleData.data.variantes;

              variantes.forEach((v) => {
                const base =
                  typeof v.precioUnitario === "number" &&
                  !Number.isNaN(v.precioUnitario)
                    ? v.precioUnitario
                    : null;
                const oferta =
                  typeof v.precioOfertaUnitario === "number" &&
                  !Number.isNaN(v.precioOfertaUnitario)
                    ? v.precioOfertaUnitario
                    : null;

                if (
                  base !== null &&
                  oferta !== null &&
                  base > 0 &&
                  oferta > 0 &&
                  oferta < base
                ) {
                  tarjetasVariantes.push({
                    productoId: producto.productoId,
                    nombreProducto: producto.nombreProducto,
                    categoria: producto.categoria || null,
                    imagenUrl: producto.imagenUrl,
                    imagenAlt: producto.imagenAlt || producto.nombreProducto,
                    variantesConStock: v.stock,
                    precioDesde: base,
                    precioOferta: oferta,
                    varianteDimensiones: v.dimensiones || null,
                  });
                }
              });
            }
          } catch (detalleError) {
            console.error(
              "Error cargando variantes para ofertas flash del producto",
              producto.productoId,
              detalleError
            );
          }
        }

        if (tarjetasVariantes.length > 0) {
          grid.innerHTML = tarjetasVariantes
            .slice(0, 4)
            .map((productoVariante) =>
              renderProductCard(productoVariante, "flash")
            )
            .join("");
        } else {
          grid.innerHTML = `
          <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: white;">
            <p style="font-size: 1.25rem; margin-bottom: 1rem;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"> <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" /> </svg> Próximamente nuevas ofertas</p>
            <a href="/tienda/catalogo.html" style="color: white; text-decoration: underline;">Ver catálogo completo</a>
          </div>
        `;
        }
      } else {
        grid.innerHTML = `
          <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: white;">
            <p style="font-size: 1.25rem; margin-bottom: 1rem;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"> <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" /> </svg> Próximamente nuevas ofertas</p>
            <a href="/tienda/catalogo.html" style="color: white; text-decoration: underline;">Ver catálogo completo</a>
          </div>
        `;
      }
    } catch (error) {
      console.error("Error cargando ofertas flash:", error);
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: white;">
          <p><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"> <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /> <path d="M12 9v4" /> <path d="M12 17h.01" /> </svg> Error al cargar ofertas. Intenta recargar la página.</p>
        </div>
      `;
    }
  }

  // ========================================
  // CARGAR NUEVOS ARRIBOS
  // ========================================
  async function loadNewArrivals(categoryId = null) {
    const grid = document.getElementById("arrivalsGrid");
    if (!grid) return;

    try {
      let url = "/api/productos?sort=newest&limit=8";
      if (categoryId) {
        url += `&categoria=${categoryId}`;
      }
      const response = await fetch(url);
      const data = await response.json();

      if (
        data.success &&
        data.data &&
        data.data.productos &&
        data.data.productos.length > 0
      ) {
        grid.innerHTML = data.data.productos
          .map((producto) => renderProductCard(producto, "arrival"))
          .join("");
      } else {
        grid.innerHTML = `
          <div style="min-width: 300px; text-align: center; padding: 3rem;">
            <p style="font-size: 1.25rem; color: #718096;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"> <path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" /> <path d="M12 22V12" /> <path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7" /> <path d="m7.5 4.27 9 5.15" /> </svg> Próximamente nuevos productos</p>
          </div>
        `;
      }
    } catch (error) {
      console.error("Error cargando nuevos arribos:", error);
      grid.innerHTML = `
        <div style="min-width: 300px; text-align: center; padding: 3rem;">
          <p style="color: #e53e3e;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="1em" height="1em" style="vertical-align:-0.125em" aria-hidden="true"> <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /> <path d="M12 9v4" /> <path d="M12 17h.01" /> </svg> Error al cargar productos</p>
        </div>
      `;
    }
  }

  // ========================================
  // DROPDOWN DE MARCAS (ESTILO SISTEMA)
  // ========================================
  function initMarcasDropdown() {
    const dropdown = document.getElementById("marcasDropdown");
    if (!dropdown) return;

    const toggle = dropdown.querySelector(".navbar-dropdown-toggle");
    const menu = dropdown.querySelector(".navbar-dropdown-menu");

    if (!toggle || !menu) return;

    // Toggle dropdown
    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      dropdown.classList.toggle("active");
    });

    // Cerrar al hacer click fuera
    document.addEventListener("click", (e) => {
      if (!dropdown.contains(e.target)) {
        dropdown.classList.remove("active");
      }
    });

    // Cargar marcas
    async function loadMarcasMenu() {
      try {
        const response = await fetch("/api/public/proveedores");
        const data = await response.json();

        if (
          data.success &&
          data.data &&
          data.data.proveedores &&
          data.data.proveedores.length > 0
        ) {
          menu.innerHTML = `
            <a href="/tienda/catalogo.html" class="navbar-dropdown-item highlight">
               Catálogo Completo
            </a>
            ${data.data.proveedores
              .map(
                (proveedor) => `
              <a 
                href="/tienda/proveedor-tienda.html?id=${proveedor.proveedorId}" 
                class="navbar-dropdown-item"
              >
                ${proveedor.nombre}
              </a>
            `
              )
              .join("")}
          `;
        } else {
          menu.innerHTML = `
            <div class="navbar-dropdown-empty">
              No hay marcas disponibles
            </div>
          `;
        }
      } catch (error) {
        console.error("Error cargando marcas:", error);
        menu.innerHTML = `
          <div class="navbar-dropdown-empty">
            Error al cargar marcas
          </div>
        `;
      }
    }

    loadMarcasMenu();
  }

  // ========================================
  // NAVEGACIÓN Y LOGOUT
  // ========================================
  function initNavigation() {
    // Botón de logout
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        
        try {
          // Limpiar datos de autenticación
          if (typeof clearAuthData === 'function') {
            clearAuthData();
          } else {
            // Fallback manual si la función no está disponible
            localStorage.removeItem("razoconnect_token");
            localStorage.removeItem("razoconnect_user");
            localStorage.removeItem("razoconnect_admin_token");
            localStorage.removeItem("razoconnect_admin");
          }
          
          // Mostrar mensaje
          if (typeof showToast === 'function') {
            showToast("Sesión cerrada exitosamente", "success");
          }
          
          // Redirigir al login
          setTimeout(() => {
            window.location.replace("/auth/login.html");
          }, 500);
        } catch (error) {
          console.error('Error al cerrar sesión:', error);
          // Forzar redirect incluso si hay error
          window.location.replace("/auth/login.html");
        }
      });
    }
  }

  // ========================================
  // SCROLL HORIZONTAL SUAVE
  // ========================================
  function initHorizontalScroll() {
    const container = document.querySelector(".arrivals-scroll-container");
    if (!container) return;

    let isDown = false;
    let startX;
    let scrollLeft;

    container.addEventListener("mousedown", (e) => {
      isDown = true;
      container.style.cursor = "grabbing";
      startX = e.pageX - container.offsetLeft;
      scrollLeft = container.scrollLeft;
    });

    container.addEventListener("mouseleave", () => {
      isDown = false;
      container.style.cursor = "grab";
    });

    container.addEventListener("mouseup", () => {
      isDown = false;
      container.style.cursor = "grab";
    });

    container.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - container.offsetLeft;
      const walk = (x - startX) * 2;
      container.scrollLeft = scrollLeft - walk;
    });

    // Touch support for mobile
    let touchStartX = 0;
    let touchScrollLeft = 0;

    container.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].pageX;
      touchScrollLeft = container.scrollLeft;
    });

    container.addEventListener("touchmove", (e) => {
      const touchX = e.touches[0].pageX;
      const walk = (touchStartX - touchX) * 1.5;
      container.scrollLeft = touchScrollLeft + walk;
    });
  }

  // ========================================
  // CARRUSEL DE OFERTAS RELÁMPAGO
  // ========================================
  function scrollOfertas(direccion) {
    const track = document.getElementById("ofertasTrack");
    if (!track) return;

    // Tomar como referencia el ancho de la primera tarjeta
    const firstCard = track.querySelector(".flash-product-card");
    const cardWidth = firstCard
      ? firstCard.getBoundingClientRect().width
      : 300;

    const gap = 20; // debe coincidir con el gap del CSS
    const delta = direccion * (cardWidth + gap);

    track.scrollBy({ left: delta, behavior: "smooth" });
  }

  // ========================================
  // ANIMACIONES AL SCROLL
  // ========================================
  function initScrollAnimations() {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -100px 0px",
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate-fade-in-up");
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    // Observar secciones
    document.querySelectorAll("section").forEach((section) => {
      observer.observe(section);
    });
  }

  // ========================================
  // MANEJO DE ERRORES DE IMAGEN
  // ========================================
  function initImageErrorHandling() {
    document.addEventListener(
      "error",
      (e) => {
        if (e.target.tagName === "IMG") {
          e.target.src =
            "https://images.unsplash.com/photo-1607344645866-009c320b63e0?w=400&h=400&fit=crop";
        }
      },
      true
    );
  }

  // ========================================
  // ANALYTICS (OPCIONAL)
  // ========================================
  function trackPageView() {
    // Aquí puedes agregar Google Analytics, Mixpanel, etc.
  }

  // ========================================
  // INICIALIZACIÓN PRINCIPAL
  // ========================================
  async function init() {
    try {
      // 1. Info del usuario y carrito
      initUserInfo();

      // 2. Hero Slider
      initHeroSlider();

      // 3. Categorías
      loadCategories();

      // 4. Cargar contenido dinámico (paralelo)
      await Promise.all([loadFlashSales(), loadNewArrivals()]);

      // 5. Dropdown de marcas
      initMarcasDropdown();

      // 6. Navegación
      initNavigation();

      // 7. Scroll horizontal
      initHorizontalScroll();

      // 8. Animaciones
      initScrollAnimations();

      // 9. Error handling
      initImageErrorHandling();

      // 10. Analytics
      trackPageView();
    } catch (error) {
      console.error(" Error inicializando página:", error);
    }
  }

  // ========================================
  // EJECUTAR CUANDO EL DOM ESTÉ LISTO
  // ========================================
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // ========================================
  // EXPONER FUNCIONES GLOBALES (OPCIONAL)
  // ========================================
  window.RazoConnectInicio = {
    loadFlashSales,
    loadNewArrivals,
  };
})();
