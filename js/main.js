/**
 * Controlador principal de Kaja Web Comercial:
 * - Enlaza configuración editable (precios, login, WhatsApp, video).
 * - Tabs interactivos por rubro, modal de video con carga diferida y scroll reveals.
 */
(function initKajaLanding() {
  const cfg = window.KAJA_SITE_CONFIG || {};
  const waUrl = `https://wa.me/${cfg.whatsappNumber || "51917782726"}?text=${encodeURIComponent(
    cfg.whatsappMessage || "Hola, quiero probar Kaja."
  )}`;

  document.querySelectorAll("[data-link='login']").forEach((el) => { el.href = cfg.appLoginUrl || "#"; });
  document.querySelectorAll("[data-link='register']").forEach((el) => { el.href = cfg.appRegisterUrl || "#"; });
  document.querySelectorAll("[data-link='whatsapp']").forEach((el) => { el.href = waUrl; });
  document.querySelectorAll("[data-link='demo-catalog']").forEach((el) => { el.href = cfg.demoCatalogUrl || "#"; });
  document.querySelectorAll("[data-link='demo-card']").forEach((el) => { el.href = cfg.demoCardUrl || "#"; });

  // Renderizado dinámico de planes desde config.js (íconos SVG propios, cero emojis)
  const CHECK_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></svg>';
  const pricingHost = document.getElementById("pricingGrid");
  if (pricingHost && Array.isArray(cfg.plans)) {
    pricingHost.innerHTML = cfg.plans
      .map((p) => {
        const href = p.ctaType === "whatsapp" ? waUrl : cfg.appRegisterUrl;
        const btnClass = p.featured ? "btn btn--primary btn--lg" : "btn btn--ghost btn--lg";
        return `
          <article class="price-card ${p.featured ? "price-card--featured" : ""} reveal">
            <span class="price-tag">${p.badge}</span>
            <h3>${p.name}</h3>
            <div>
              <span class="price-amount">${cfg.currency || "S/"} ${p.price}</span>
              <span class="price-period">${p.period}</span>
            </div>
            <p style="font-size:.9rem;opacity:.82;">${p.description}</p>
            <ul class="price-features">
              ${p.features.map((f) => `<li>${CHECK_SVG}<span>${f}</span></li>`).join("")}
            </ul>
            <a href="${href}" target="_blank" rel="noopener" class="${btnClass}">${p.ctaLabel}</a>
          </article>`;
      })
      .join("");
  }

  // Selector de capturas reales de Kaja (POS vs Panel Principal)
  const previewImg = document.getElementById("appPreviewImg");
  const PREVIEW_MAP = {
    pos: { src: "./assets/screen-pos.jpg", alt: "Interfaz real del Punto de Venta Kaja POS" },
    dashboard: { src: "./assets/screen-dashboard.jpg", alt: "Panel Principal real de Kaja con ventas del día y accesos rápidos" },
  };
  document.querySelectorAll("[data-preview]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-preview");
      const info = PREVIEW_MAP[key];
      if (!info || !previewImg) return;
      document.querySelectorAll("[data-preview]").forEach((b) => b.classList.remove("preview-tab--active"));
      btn.classList.add("preview-tab--active");
      previewImg.classList.remove("preview-swap");
      void previewImg.offsetWidth;
      previewImg.src = info.src;
      previewImg.alt = info.alt;
      previewImg.classList.add("preview-swap");
    });
  });

  // Selector interactivo por rubro
  const INDUSTRIES = {
    restaurante: {
      title: "Restaurantes, Cafeterías y Pollerías",
      desc: "Tus clientes escanean el QR de su mesa con validación GPS anti-fraude, el pedido cae directo a cocina/caja, descuenta ingredientes de tus recetas y suma puntos en su Google Wallet.",
      tags: ["Mesas con QR + GPS", "Menú y Recetas", "Descuento automático de insumos", "Pedidos por WhatsApp"],
    },
    bodega: {
      title: "Bodegas, Minimarkets y Abarrotes",
      desc: "Escanea códigos de barras directo con la cámara de tu celular, vende incluso si se va el internet y recibe pagos con Yape/Plin sin descuadres al cierre de caja.",
      tags: ["Escáner con cámara", "Modo Offline real", "Autocompletado de productos", "Control de stock bajo"],
    },
    farmacia: {
      title: "Boticas y Farmacias",
      desc: "Control estricto por SKU y lotes, permisos diferenciados para cada vendedor, búsqueda ultrarrápida y club de puntos para clientes frecuentes.",
      tags: ["Escáner de códigos", "Permisos por empleado", "Tarjetas NFC de fidelidad", "Boletas y Facturas"],
    },
    moda: {
      title: "Tiendas de Ropa y Calzado",
      desc: "Gestiona tallas, colores y fotos de catálogo web listo para compartir en Instagram o WhatsApp, con stock sincronizado entre tienda física y online.",
      tags: ["Tallas y colores", "Catálogo Web en vivo", "Stock por sucursal", "Promociones en POS"],
    },
    ferreteria: {
      title: "Ferreterías y Materiales",
      desc: "Vende por unidad, peso o metro lineal sin complicaciones, controla varias sucursales y registra ingresos y salidas del personal con QR dinámico.",
      tags: ["Venta por metros y unidades", "Multi-sucursal", "Control de asistencia QR", "Reportes diarios"],
    },
  };

  const indPanel = document.getElementById("industryPanel");
  const indTabs = Array.from(document.querySelectorAll("[data-industry]"));
  let prevIndIdx = 0;
  indTabs.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      const dirClass = idx >= prevIndIdx ? "industry-panel--right" : "industry-panel--left";
      prevIndIdx = idx;
      indTabs.forEach((b) => b.classList.remove("ind-tab--active"));
      btn.classList.add("ind-tab--active");
      const info = INDUSTRIES[btn.getAttribute("data-industry")];
      if (!info || !indPanel) return;
      indPanel.classList.remove("industry-panel--right", "industry-panel--left");
      indPanel.innerHTML = `
        <h3>${info.title}</h3>
        <p>${info.desc}</p>
        <ul class="industry-list">${info.tags.map((t) => `<li>${t}</li>`).join("")}</ul>`;
      void indPanel.offsetWidth;
      indPanel.classList.add(dirClass);
    });
  });

  // Modal de video con carga diferida (0 KB al cargar la página)
  const modal = document.getElementById("videoModal");
  const player = document.getElementById("demoVideoPlayer");
  function openVideo() {
    if (!modal || !player) return;
    if (!player.src) player.src = cfg.videoUrl || "./assets/kaja-demo.mp4";
    modal.classList.remove("hidden");
    player.play().catch(() => {});
  }
  function closeVideo() {
    if (!modal || !player) return;
    player.pause();
    modal.classList.add("hidden");
  }
  document.querySelectorAll("[data-open-video]").forEach((el) => el.addEventListener("click", openVideo));
  document.getElementById("closeVideoModal")?.addEventListener("click", closeVideo);
  modal?.addEventListener("click", (e) => { if (e.target === modal) closeVideo(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeVideo(); });

  // Scroll reveals fluidos
  const revealObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal--visible");
          revealObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

  // Inclinación 3D interactiva del teléfono Kaja en el Hero
  const phone = document.getElementById("heroPhone3d");
  if (phone && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.addEventListener(
      "pointermove",
      (e) => {
        if (window.innerWidth < 860) return;
        const rx = ((e.clientY / window.innerHeight) - 0.5) * -14;
        const ry = ((e.clientX / window.innerWidth) - 0.5) * 18;
        phone.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      },
      { passive: true }
    );
  }

  // Contadores animados en la banda naranja de métricas
  const counters = document.querySelectorAll("[data-count-to]");
  const countObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.getAttribute("data-count-to") || 0);
        const prefix = el.getAttribute("data-prefix") || "";
        const suffix = el.getAttribute("data-suffix") || "";
        const start = performance.now();
        const dur = 1100;
        const tick = (now) => {
          const p = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        countObs.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((el) => countObs.observe(el));
})();
