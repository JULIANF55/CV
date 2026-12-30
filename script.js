document.addEventListener('DOMContentLoaded', function () {

  // ─── VERSIÓN Y ACTUALIZACIÓN FORZADA EN TODOS LOS DISPOSITIVOS ───
  const APP_VERSION = window.__CV_VERSION__ || '2026.12.30.3';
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
    } catch (_) {}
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
    } catch (_) {}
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

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) checkForRemoteUpdate();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkForRemoteUpdate();
  });

  // ─── DICCIONARIO ES / EN ───
  const I18N = {
    es: {
      'nav.profile': 'Perfil',
      'nav.skills': 'Habilidades',
      'nav.projects': 'Proyectos',
      'nav.education': 'Formación',
      'nav.experience': 'Experiencia',
      'nav.contact': 'Contacto',
      'hero.greeting': 'Hola, soy',
      'hero.role1': 'Desarrollador IT',
      'hero.role2': 'Programador Web',
      'hero.role3': 'Soporte Técnico',
      'hero.bio': 'Técnico en programación de software con experiencia en desarrollo web, bases de datos, soporte técnico empresarial y análisis de datos. Proactivo, orientado a resultados y en constante evolución técnica. Combino experiencia corporativa con proyectos web propios en producción.',
      'hero.downloadCv': 'Descargar CV',
      'hero.copyEmail': 'Copiar correo',
      'hero.copied': '¡Correo copiado!',
      'hero.downloaded': '¡Descargado!',
      'stats.companies': 'Empresas',
      'stats.years': 'Años de experiencia',
      'stats.projects': 'Proyectos en vivo',
      'stats.certs': 'Certificados académicos',
      'personal.title': 'Información Personal',
      'personal.location': 'Ubicación',
      'personal.email': 'Correo electrónico',
      'personal.phone': 'Teléfono / WhatsApp',
      'personal.birth': 'Fecha de nacimiento',
      'personal.birthDate': '23 de junio de 1999',
      'personal.yearsOld': 'años',
      'skills.title': 'Habilidades Técnicas',
      'skills.catWeb': 'Desarrollo Web',
      'skills.catBackend': 'Backend y Bases de Datos',
      'skills.catData': 'Datos y Productividad',
      'skills.catTools': 'Herramientas e Idiomas',
      'skills.excelAdv': 'Excel Avanzado',
      'skills.dataAnalysis': 'Análisis de Datos',
      'skills.office': 'Suite Ofimática',
      'skills.support': 'Soporte Técnico N1',
      'skills.english': 'Inglés B1',
      'projects.title': 'Proyectos y Emprendimiento',
      'projects.p1.tag': 'Emprendimiento propio',
      'projects.p1.desc': 'Emprendimiento personal y catálogo web tipo PWA enfocado en figuras coleccionables, cuadros 3D, juguetes sensoriales y detalles personalizados en PLA y PETG en Bogotá, con SEO estructurado y experiencia mobile-first.',
      'projects.p1.chip': 'E-commerce / Catálogo',
      'projects.p2.tag': 'Página / Web App',
      'projects.p2.desc': 'Aplicación web interactiva para organizar tareas, metas y productividad diaria con cronómetro/Pomodoro, temas visuales personalizables y tutorial guiado paso a paso.',
      'projects.p3.tag': 'Aplicación Web',
      'projects.p3.desc': 'Aplicación web tipo app móvil (SPA) diseñada para registrar y controlar finanzas personales e ingresos/gastos, con navegación inferior, temas claro/oscuro y arquitectura modular.',
      'projects.p3.chip': 'Finanzas',
      'projects.visit': 'Visitar sitio',
      'projects.demo': 'Abrir app',
      'projects.code': 'Código',
      'chip.customerService': 'Atención al cliente',
      'chip.techSupport': 'Soporte técnico',
      'chip.phoneSupport': 'Atención telefónica',
      'chip.sales': 'Ventas',
      'chip.install': 'Instalación',
      'chip.maint': 'Mantenimiento',
      'chip.auto': 'Automatización',
      'chip.alarms': 'Alarmas',
      'education.title': 'Formación Académica',
      'badge.new': 'Nuevo',
      'badge.latest': 'Más reciente',
      'edu.focus': 'Enfoque:',
      'edu.institution': 'Institución:',
      'edu.status': 'Estado:',
      'edu.completed': 'Finalizado',
      'edu.excel.title': 'Excel Avanzado y Fundamentos de Power BI',
      'edu.excel.focus': 'Análisis de Datos Empresariales (48 horas)',
      'edu.excel.status': 'Finalizado · Octubre 2026',
      'edu.senaDev.title': 'Técnico en Programación de Software',
      'edu.english.title': 'Inglés B1',
      'edu.senaAdmin.title': 'Técnico en Asistencia Administrativa',
      'edu.highschool.title': 'Bachillerato Académico',
      'btn.cert': 'Ver Certificado',
      'exp.title': 'Experiencia Laboral',
      'exp.filterAll': 'Todas',
      'exp.filterTech': 'IT y Técnico',
      'exp.filterService': 'Servicio y Comercial',
      'exp.ceva.period': 'May 2025 – May 2026 · 1 año',
      'exp.ceva.role': 'Aprendiz IT',
      'exp.ceva.b1': 'Soporte técnico de primer nivel en aplicativos empresariales y procesos de facturación.',
      'exp.ceva.b2': 'Análisis y seguimiento del funcionamiento de módulos del sistema CIMA Web.',
      'exp.ceva.b3': 'Desarrollo, ajuste y corrección de funcionalidades en PHP y JavaScript.',
      'exp.ceva.b4': 'Identificación y solución de errores (debugging) en el software.',
      'exp.ceva.b5': 'Creación, modificación y consulta de bases de datos MySQL mediante SQL.',
      'exp.ceva.b6': 'Ejecución de pruebas funcionales en entornos de pruebas, local y producción.',
      'exp.ceva.b7': 'Elaboración de manuales técnicos, funcionales y de usuario.',
      'exp.ceva.b8': 'Control de versiones con Bitbucket y automatización de procesos internos.',
      'exp.ceva.b9': 'Integración y validación de información mediante archivos XML.',
      'exp.millenium.period': 'Feb 2024 – Oct 2025 · 20 meses',
      'exp.millenium.role': 'Agente de Líneas Informativas',
      'exp.millenium.b1': 'Atención al cliente para la campaña Compensar Web Center.',
      'exp.millenium.b2': 'Asesoría en recreación, educación y deporte dentro del portafolio Compensar.',
      'exp.millenium.b3': 'Acompañamiento y soporte al usuario mediante chat en tiempo real.',
      'exp.millenium.b4': 'Gestión de solicitudes, consultas y orientación sobre productos y servicios.',
      'exp.getcom.period': 'Dic 2022 – Dic 2023 · 1 año',
      'exp.getcom.role': 'Asesor SAC',
      'exp.getcom.b1': 'Soporte y atención al cliente para la campaña DiDi Food.',
      'exp.getcom.b2': 'Gestión de incidencias y consultas de clientes y conductores vía telefónica y chat.',
      'exp.getcom.b3': 'Resolución de problemas operativos relacionados con la aplicación.',
      'exp.esl.period': 'Abr 2021 – Sep 2021 · 5 meses',
      'exp.esl.role': 'Asesor de Ventas',
      'exp.esl.b1': 'Venta de cursos de inglés para la campaña Open English.',
      'exp.esl.b2': 'Asesoría personalizada a clientes potenciales sobre planes y beneficios.',
      'exp.esl.b3': 'Gestión de cartera de prospectos y seguimiento comercial.',
      'exp.gnp.period': 'Sep 2019 – Sep 2020 · 1 año',
      'exp.gnp.role': 'Agente Call Center',
      'exp.gnp.b1': 'Venta de planes de celular para la campaña Claro Móvil.',
      'exp.gnp.b2': 'Atención telefónica a clientes, manejo de objeciones y cierre de ventas.',
      'exp.gnp.b3': 'Cumplimiento de métricas y objetivos de ventas mensuales.',
      'exp.sermar.period': 'Jul 2018 – Ene 2019 · 6 meses',
      'exp.sermar.role': 'Técnico de Puertas Eléctricas',
      'exp.sermar.b1': 'Instalación y mantenimiento de puertas eléctricas automáticas.',
      'exp.sermar.b2': 'Fabricación parcial: pulido, pintura y ensamble de estructuras metálicas.',
      'exp.sermar.b3': 'Configuración de mecanismos de apertura y cierre remoto.',
      'exp.sermar.b4': 'Instalación de sistemas de alarma de seguridad perimetral eléctrica.',
      'contact.title': 'Contacto y Redes',
      'contact.subtitle': 'Disponible para oportunidades en desarrollo web, soporte IT y análisis de datos.',
      'footer.location': 'Bogotá, Colombia'
    },
    en: {
      'nav.profile': 'Profile',
      'nav.skills': 'Skills',
      'nav.projects': 'Projects',
      'nav.education': 'Education',
      'nav.experience': 'Experience',
      'nav.contact': 'Contact',
      'hero.greeting': 'Hi, I am',
      'hero.role1': 'IT Developer',
      'hero.role2': 'Web Developer',
      'hero.role3': 'IT Support',
      'hero.bio': 'Software Programming Technician with experience in web development, databases, enterprise IT support, and business data analysis. Proactive, results-driven, and continuously growing by combining corporate experience with live production web projects.',
      'hero.downloadCv': 'Download CV',
      'hero.copyEmail': 'Copy email',
      'hero.copied': 'Email copied!',
      'hero.downloaded': 'Downloaded!',
      'stats.companies': 'Companies',
      'stats.years': 'Years of experience',
      'stats.projects': 'Live projects',
      'stats.certs': 'Academic certificates',
      'personal.title': 'Personal Information',
      'personal.location': 'Location',
      'personal.email': 'Email',
      'personal.phone': 'Phone / WhatsApp',
      'personal.birth': 'Date of birth',
      'personal.birthDate': 'June 23, 1999',
      'personal.yearsOld': 'years old',
      'skills.title': 'Technical Skills',
      'skills.catWeb': 'Web Development',
      'skills.catBackend': 'Backend & Databases',
      'skills.catData': 'Data & Productivity',
      'skills.catTools': 'Tools & Languages',
      'skills.excelAdv': 'Advanced Excel',
      'skills.dataAnalysis': 'Data Analysis',
      'skills.office': 'Office Suite',
      'skills.support': 'Tier-1 IT Support',
      'skills.english': 'English B1',
      'projects.title': 'Projects & Entrepreneurship',
      'projects.p1.tag': 'Own Venture',
      'projects.p1.desc': 'Personal business and PWA web catalog for multicolor 3D printing (collectible figures, 3D frames, sensory toys, and custom pieces in PLA & PETG in Bogotá), built with structured SEO and mobile-first UX.',
      'projects.p1.chip': 'E-commerce / Catalog',
      'projects.p2.tag': 'Website / Web App',
      'projects.p2.desc': 'Interactive web application to manage daily tasks, goals, and productivity featuring a Pomodoro/stopwatch timer, customizable themes, and a guided step-by-step tutorial.',
      'projects.p3.tag': 'Web Application',
      'projects.p3.desc': 'Mobile-first single-page application (SPA) built for tracking personal expenses and finances, featuring native-style bottom navigation, light/dark themes, and modular ES architecture.',
      'projects.p3.chip': 'Finance',
      'projects.visit': 'Visit site',
      'projects.demo': 'Open app',
      'projects.code': 'Code',
      'chip.customerService': 'Customer Service',
      'chip.techSupport': 'Tech Support',
      'chip.phoneSupport': 'Phone Support',
      'chip.sales': 'Sales',
      'chip.install': 'Installation',
      'chip.maint': 'Maintenance',
      'chip.auto': 'Automation',
      'chip.alarms': 'Security Alarms',
      'education.title': 'Education & Certifications',
      'badge.new': 'New',
      'badge.latest': 'Most recent',
      'edu.focus': 'Focus:',
      'edu.institution': 'Institution:',
      'edu.status': 'Status:',
      'edu.completed': 'Completed',
      'edu.excel.title': 'Advanced Excel & Power BI Fundamentals',
      'edu.excel.focus': 'Business Data Analysis (48 hours)',
      'edu.excel.status': 'Completed · October 2026',
      'edu.senaDev.title': 'Software Programming Technician',
      'edu.english.title': 'English B1 Certification',
      'edu.senaAdmin.title': 'Administrative Assistance Technician',
      'edu.highschool.title': 'High School Diploma',
      'btn.cert': 'View Certificate',
      'exp.title': 'Work Experience',
      'exp.filterAll': 'All',
      'exp.filterTech': 'IT & Technical',
      'exp.filterService': 'Service & Sales',
      'exp.ceva.period': 'May 2025 – May 2026 · 1 year',
      'exp.ceva.role': 'IT Intern / Apprentice',
      'exp.ceva.b1': 'Tier-1 technical support for enterprise business applications and billing workflows.',
      'exp.ceva.b2': 'Analysis and monitoring of CIMA Web system modules.',
      'exp.ceva.b3': 'Development, enhancements, and bug fixes in PHP and JavaScript.',
      'exp.ceva.b4': 'Root-cause troubleshooting and software debugging.',
      'exp.ceva.b5': 'Creation, maintenance, and querying of MySQL databases using SQL.',
      'exp.ceva.b6': 'Functional testing across staging, local, and production environments.',
      'exp.ceva.b7': 'Authoring technical, functional, and end-user documentation.',
      'exp.ceva.b8': 'Version control with Bitbucket and internal process automation.',
      'exp.ceva.b9': 'Data integration and validation via XML files.',
      'exp.millenium.period': 'Feb 2024 – Oct 2025 · 20 months',
      'exp.millenium.role': 'Information Line Agent',
      'exp.millenium.b1': 'Customer support for the Compensar Web Center campaign.',
      'exp.millenium.b2': 'Guidance on recreation, education, and sports services.',
      'exp.millenium.b3': 'Real-time user support and guidance via live chat.',
      'exp.millenium.b4': 'Handling requests, inquiries, and service orientation.',
      'exp.getcom.period': 'Dec 2022 – Dec 2023 · 1 year',
      'exp.getcom.role': 'Customer Support Advisor',
      'exp.getcom.b1': 'Customer and technical support for the DiDi Food campaign.',
      'exp.getcom.b2': 'Incident management for customers and drivers via phone and chat.',
      'exp.getcom.b3': 'Resolution of operational issues related to the mobile app.',
      'exp.esl.period': 'Apr 2021 – Sep 2021 · 5 months',
      'exp.esl.role': 'Sales Advisor',
      'exp.esl.b1': 'Sales of English courses for the Open English campaign.',
      'exp.esl.b2': 'Personalized consulting on plans and benefits for prospective clients.',
      'exp.esl.b3': 'Lead pipeline management and commercial follow-up.',
      'exp.gnp.period': 'Sep 2019 – Sep 2020 · 1 year',
      'exp.gnp.role': 'Call Center Agent',
      'exp.gnp.b1': 'Mobile plan sales for the Claro Móvil campaign.',
      'exp.gnp.b2': 'Inbound/outbound customer handling, objection management, and closing.',
      'exp.gnp.b3': 'Consistent achievement of monthly sales KPIs.',
      'exp.sermar.period': 'Jul 2018 – Jan 2019 · 6 months',
      'exp.sermar.role': 'Electric Gate Technician',
      'exp.sermar.b1': 'Installation and maintenance of automated electric gates.',
      'exp.sermar.b2': 'Metal structure assembly, polishing, and finishing.',
      'exp.sermar.b3': 'Configuration of remote opening and closing automation systems.',
      'exp.sermar.b4': 'Installation of perimeter electric security alarm systems.',
      'contact.title': 'Contact & Social Links',
      'contact.subtitle': 'Available for opportunities in web development, IT support, and data analysis.',
      'footer.location': 'Bogotá, Colombia'
    }
  };

  // ─── REFERENCIAS ───
  const btnVolverArriba     = document.getElementById('btn-volver-arriba');
  const themeSwitch         = document.getElementById('theme-switch');
  const langSwitch          = document.getElementById('lang-switch');
  const langLabel           = document.getElementById('lang-label');
  const navToggle           = document.getElementById('nav-toggle');
  const navLinks            = document.getElementById('nav-links');
  const navAnchorLinks      = document.querySelectorAll('.nav-links a');
  const botonesCertificados = document.querySelectorAll('.btn-certificado');
  const filterBtns          = document.querySelectorAll('.filter-btn');
  const expItems            = document.querySelectorAll('.experiencia-item');
  const modal               = document.getElementById('certificado-modal');
  const modalClose          = document.querySelector('.modal-close');
  const modalTitle          = document.querySelector('.modal-title');
  const modalBody           = modal ? modal.querySelector('.modal-body') : null;
  const scrollProgress      = document.getElementById('scroll-progress');
  const scrollAnimations    = document.querySelectorAll('.scroll-animation');
  const statNumbers         = document.querySelectorAll('.stat-number');
  const edadActualEl        = document.getElementById('edad-actual');
  const footerYearEl        = document.getElementById('footer-year');
  const btnCopiarCorreo     = document.getElementById('btn-copiar-correo');
  const btnDescargarCV      = document.getElementById('btn-descargar-cv');

  let currentLang   = 'es';
  let scrollTicking = false;

  // ─── INICIALIZAR ───
  init();

  function init() {
    updateDynamicDates();
    restoreSavedTheme();
    restoreSavedLanguage();

    window.addEventListener('scroll', onScroll, { passive: true });
    updateScrollUI();
    initScrollAnimations();
    initStatsObserver();
    initActiveNavObserver();
  }

  // ─── EDAD Y AÑO DINÁMICOS ───
  function updateDynamicDates() {
    const today = new Date();
    if (footerYearEl) footerYearEl.textContent = String(today.getFullYear());
    if (!edadActualEl) return;
    const birth = new Date(1999, 5, 23);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    if (age >= 25 && age <= 100) {
      edadActualEl.textContent = String(age);
    }
  }

  // ─── IDIOMA ES / EN ───
  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'es';
    const dict = I18N[currentLang];
    document.documentElement.lang = currentLang;

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });

    if (langLabel) {
      langLabel.textContent = currentLang === 'es' ? 'EN' : 'ES';
    }

    try { localStorage.setItem('cv_lang', currentLang); } catch (_) {}
  }

  function restoreSavedLanguage() {
    let saved = 'es';
    try { saved = localStorage.getItem('cv_lang') || 'es'; } catch (_) {}
    applyLanguage(saved);
  }

  if (langSwitch) {
    langSwitch.addEventListener('click', () => {
      applyLanguage(currentLang === 'es' ? 'en' : 'es');
    });
  }

  // ─── MENÚ MÓVIL ───
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      const icon = navToggle.querySelector('i');
      if (icon) icon.className = isOpen ? 'fas fa-times' : 'fas fa-bars';
    });

    navAnchorLinks.forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        const icon = navToggle.querySelector('i');
        if (icon) icon.className = 'fas fa-bars';
      });
    });
  }

  // ─── NAVEGACIÓN ACTIVA EN SCROLL ───
  function initActiveNavObserver() {
    if (!('IntersectionObserver' in window) || !navAnchorLinks.length) return;
    const sections = Array.from(navAnchorLinks)
      .map(a => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = '#' + entry.target.id;
        navAnchorLinks.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === id);
        });
      });
    }, { rootMargin: '-25% 0px -65% 0px', threshold: 0 });

    sections.forEach(sec => observer.observe(sec));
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

  // ─── SCROLL ANIMATIONS ───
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
    }, { threshold: 0.06 });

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
        const suffix = el.getAttribute('data-suffix') || '';
        animateCounter(el, 0, target, 900, suffix);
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

  function animateCounter(el, start, end, duration, suffix) {
    const startTime = performance.now();
    function update(currentTime) {
      const elapsed  = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(start + (end - start) * eased)) + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  // ─── FILTROS DE EXPERIENCIA ───
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach(b => b.classList.toggle('active', b === btn));
      expItems.forEach(item => {
        const cat = item.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;
        item.classList.toggle('is-hidden', !show);
      });
    });
  });

  // ─── COPIAR CORREO ───
  if (btnCopiarCorreo) {
    btnCopiarCorreo.addEventListener('click', async function () {
      const email = this.getAttribute('data-email') || 'julianforero55555@gmail.com';
      const labelSpan = this.querySelector('span');
      const iconEl    = this.querySelector('i');
      try {
        await navigator.clipboard.writeText(email);
      } catch (_) {
        const tmp = document.createElement('input');
        tmp.value = email;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
      }

      if (labelSpan) labelSpan.textContent = I18N[currentLang]['hero.copied'];
      if (iconEl) iconEl.className = 'fas fa-check';
      setTimeout(() => {
        if (labelSpan) labelSpan.textContent = I18N[currentLang]['hero.copyEmail'];
        if (iconEl) iconEl.className = 'fas fa-copy';
      }, 2200);
    });
  }

  // ─── MODAL CERTIFICADOS ───
  botonesCertificados.forEach(boton => {
    boton.addEventListener('click', function (e) {
      e.preventDefault();
      if (!modal || !modalBody || !modalTitle) return;

      const ruta   = this.getAttribute('data-certificado');
      const nombre = (this.querySelector('.sr-only')?.textContent || 'Certificado').replace(/^de\s+/i, '');
      const isEn   = currentLang === 'en';

      modalTitle.textContent = (isEn ? 'Certificate: ' : 'Certificado: ') + nombre;
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';

      modalBody.innerHTML = `
        <div class="pdf-container">
          <iframe class="pdf-frame" src="${ruta}" title="${nombre}">
            <p>${isEn ? 'Your browser cannot display embedded PDFs.' : 'Tu navegador no puede mostrar PDFs integrados.'}
               <a href="${ruta}" target="_blank" rel="noopener noreferrer">${isEn ? 'Open PDF' : 'Haz clic aquí para abrirlo'}</a>
            </p>
          </iframe>
          <p class="pdf-mobile-notice">
            ${isEn ? 'If the mobile viewer does not show the full document, open or download it directly:' : 'Si el visor móvil no muestra el documento completo, ábrelo o descárgalo directamente:'}
          </p>
          <div class="pdf-actions">
            <a href="${ruta}" download class="btn-download">
              <i class="fas fa-download" aria-hidden="true"></i> ${isEn ? 'Download PDF' : 'Descargar PDF'}
            </a>
            <a href="${ruta}" target="_blank" rel="noopener noreferrer" class="btn-open">
              <i class="fas fa-external-link-alt" aria-hidden="true"></i> ${isEn ? 'Open in new tab' : 'Abrir en nueva pestaña'}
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
  if (btnDescargarCV) {
    btnDescargarCV.addEventListener('click', function () {
      const span = this.querySelector('span');
      const icon = this.querySelector('i');
      if (span) span.textContent = I18N[currentLang]['hero.downloaded'];
      if (icon) icon.className = 'fas fa-check';
      setTimeout(() => {
        if (span) span.textContent = I18N[currentLang]['hero.downloadCv'];
        if (icon) icon.className = 'fas fa-download';
      }, 2400);
    });
  }

});
