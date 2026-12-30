document.addEventListener('DOMContentLoaded', function () {

  // ─── VERSIÓN Y ACTUALIZACIÓN FORZADA EN TODOS LOS DISPOSITIVOS ───
  const APP_VERSION = window.__CV_VERSION__ || '2026.12.30.2';
  const VERSION_KEY = 'cv_app_version';
  const RELOAD_KEY  = 'cv_reloaded_version';

  async function clearBrowserCaches() {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map(key => caches.delete(key)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(reg => reg.unregister()));
      }
    } catch (_) {
      // Ignorar errores de almacenamiento restringido
    }
  }

  function forceCleanReload(targetVersion) {
    try {
      if (sessionStorage.getItem(RELOAD_KEY) === targetVersion) return;
      sessionStorage.setItem(RELOAD_KEY, targetVersion);
    } catch (_) {}

    clearBrowserCaches().finally(() => {
      const url = new URL(window.location.href);
      url.searchParams.set('_v', targetVersion);
      window.location.replace(url.toString());
    });
  }

  async function checkForRemoteUpdate() {
    if (!/^https?:$/.test(window.location.protocol)) return;
    try {
      const response = await fetch(`version.json?t=${Date.now()}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' }
      });
      if (!response.ok) return;
      const data = await response.json();
      if (data && data.version && data.version !== APP_VERSION) {
        forceCleanReload(data.version);
      }
    } catch (_) {
      // Sin conexión o entorno offline: continuar sin interrumpir
    }
  }

  function syncLocalVersion() {
    try {
      const stored = localStorage.getItem(VERSION_KEY);
      if (stored !== APP_VERSION) {
        localStorage.setItem(VERSION_KEY, APP_VERSION);
        clearBrowserCaches();
      }
    } catch (_) {}
  }

  syncLocalVersion();
  checkForRemoteUpdate();

  // Revalidar al volver de caché atrás/adelante (móviles iOS/Android) o al reactivar pestaña
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) checkForRemoteUpdate();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkForRemoteUpdate();
  });

  // ─── REFERENCIAS ───
  const btnVolverArriba     = document.getElementById('btn-volver-arriba');
  const themeSwitch         = document.getElementById('theme-switch');
  const botonesCertificados = document.querySelectorAll('.btn-certificado');
  const modal               = document.getElementById('certificado-modal');
  const modalClose          = document.querySelector('.modal-close');
  const modalTitle          = document.querySelector('.modal-title');
  const modalBody           = modal ? modal.querySelector('.modal-body') : null;
  const typingEffect        = document.querySelector('.typing-effect');
  const scrollProgress      = document.getElementById('scroll-progress');
  const scrollAnimations    = document.querySelectorAll('.scroll-animation');
  const statNumbers         = document.querySelectorAll('.stat-number');
  const edadActualEl        = document.getElementById('edad-actual');

  let scrollTicking = false;

  // ─── INICIALIZAR ───
  init();

  function init() {
    updateDynamicAge();
    restoreSavedTheme();

    if (typingEffect) {
      setTimeout(() => typingEffect.classList.add('animate'), 350);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    updateScrollUI();
    initScrollAnimations();
    initStatsObserver();
  }

  // ─── EDAD DINÁMICA ───
  function updateDynamicAge() {
    if (!edadActualEl) return;
    const birth = new Date(1999, 5, 23); // 23 de junio de 1999
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    if (age >= 25 && age <= 100) {
      edadActualEl.textContent = String(age);
    }
  }

  // ─── SCROLL HANDLER (throttled con rAF) ───
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      updateScrollUI();
      scrollTicking = false;
    });
  }

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress  = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      scrollProgress.style.width = progress + '%';
    }
    if (btnVolverArriba) {
      btnVolverArriba.classList.toggle('visible', scrollTop > 300);
    }
  }

  // ─── SCROLL ANIMATIONS (Intersection Observer) ───
  function initScrollAnimations() {
    if (!('IntersectionObserver' in window)) {
      scrollAnimations.forEach(el => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    scrollAnimations.forEach(el => observer.observe(el));
  }

  // ─── STATS COUNTER ───
  function initStatsObserver() {
    const statsContainer = document.querySelector('.stats-container');
    if (!statsContainer) return;

    let statsAnimated = false;
    const runCounters = () => {
      if (statsAnimated) return;
      statsAnimated = true;
      statNumbers.forEach(el => {
        const target = parseInt(el.getAttribute('data-target'), 10) || 0;
        animateCounter(el, 0, target, 1000);
      });
    };

    if (!('IntersectionObserver' in window)) {
      runCounters();
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          runCounters();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });

    observer.observe(statsContainer);
  }

  function animateCounter(el, start, end, duration) {
    const startTime = performance.now();
    function update(currentTime) {
      const elapsed  = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(start + (end - start) * eased));
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  // ─── MODAL CERTIFICADOS ───
  botonesCertificados.forEach(boton => {
    boton.addEventListener('click', function (e) {
      e.preventDefault();
      if (!modal || !modalBody || !modalTitle) return;

      const ruta   = this.getAttribute('data-certificado');
      const nombre = (this.querySelector('.sr-only')?.textContent || 'Certificado').replace(/^de\s+/i, '');

      modalTitle.textContent = 'Certificado: ' + nombre;
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';

      modalBody.innerHTML = `
        <div class="pdf-container">
          <iframe class="pdf-frame" src="${ruta}" title="Certificado ${nombre}">
            <p>Tu navegador no puede mostrar PDFs integrados.
               <a href="${ruta}" target="_blank" rel="noopener noreferrer">Haz clic aquí para abrirlo</a>
            </p>
          </iframe>
          <p class="pdf-mobile-notice">
            Si el visor móvil no muestra el documento completo, ábrelo o descárgalo directamente:
          </p>
          <div class="pdf-actions">
            <a href="${ruta}" download class="btn-download">
              <i class="fas fa-download" aria-hidden="true"></i> Descargar PDF
            </a>
            <a href="${ruta}" target="_blank" rel="noopener noreferrer" class="btn-open">
              <i class="fas fa-external-link-alt" aria-hidden="true"></i> Abrir en nueva pestaña
            </a>
          </div>
        </div>`;
    });
  });

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
    if (modalBody) modalBody.innerHTML = '';
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal && modal.classList.contains('active')) closeModal();
  });

  // ─── TEMA OSCURO/CLARO ───
  function restoreSavedTheme() {
    document.documentElement.classList.remove('dark-theme-init');
    let savedTheme = null;
    try { savedTheme = localStorage.getItem('theme'); } catch (_) {}
    if (savedTheme === 'dark') {
      document.body.classList.add('dark-theme');
      const icon = themeSwitch ? themeSwitch.querySelector('i') : null;
      if (icon) icon.className = 'fas fa-sun';
    }
  }

  if (themeSwitch) {
    themeSwitch.addEventListener('click', function () {
      document.body.classList.toggle('dark-theme');
      const isDark = document.body.classList.contains('dark-theme');
      const icon = this.querySelector('i');
      if (icon) icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
      try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch (_) {}
    });
  }

  // ─── BOTÓN VOLVER ARRIBA ───
  if (btnVolverArriba) {
    btnVolverArriba.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ─── DESCARGAR CV ───
  const btnDescargarCV = document.getElementById('btn-descargar-cv');
  if (btnDescargarCV) {
    btnDescargarCV.addEventListener('click', function () {
      const original = this.innerHTML;
      this.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i> ¡Descargado!';
      this.style.background = 'linear-gradient(135deg,#27ae60,#2ecc71)';
      this.style.color = '#ffffff';
      setTimeout(() => {
        this.innerHTML = original;
        this.style.background = '';
        this.style.color = '';
      }, 2500);
    });
  }

});
