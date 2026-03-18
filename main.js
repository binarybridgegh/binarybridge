/* =============================
   Binary Bridge Ghana — JavaScript
   ============================= */

document.addEventListener('DOMContentLoaded', () => {

  // ---- NAVBAR SCROLL ----
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  const CARDS_PER_PAGE = 12;

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  });

  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Close menu when clicking a nav link
  navLinks?.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger?.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  // ---- ACTIVE NAV LINK ON SCROLL ----
  const sections = document.querySelectorAll('section[id]');
  const navLinkEls = document.querySelectorAll('.nav-link');

  function updateActiveNav() {
    const scrollY = window.scrollY;
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        navLinkEls.forEach(link => {
          link.classList.remove('active-nav');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active-nav');
          }
        });
      }
    });
  }
  window.addEventListener('scroll', updateActiveNav);

  // ---- PARTICLES ----
  const particlesContainer = document.getElementById('particles');
  if (particlesContainer) {
    const colors = ['#0056D2', '#00E676', '#FF6F00'];
    for (let i = 0; i < 25; i++) {
      const p = document.createElement('div');
      p.classList.add('particle');
      const size = Math.random() * 4 + 2;
      p.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${Math.random() * 100}%;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        animation-duration: ${Math.random() * 12 + 8}s;
        animation-delay: ${Math.random() * 10}s;
      `;
      particlesContainer.appendChild(p);
    }
  }

  // ---- COUNTER ANIMATION ----
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const duration = 1800;
    const step = 16;
    const increment = (target / (duration / step));
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        el.textContent = target.toLocaleString();
        clearInterval(timer);
      } else {
        el.textContent = Math.floor(current).toLocaleString();
      }
    }, step);
  }

  // ---- INTERSECTION OBSERVER for fade-ins + counters ----
  const statsTriggered = new Set();

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !statsTriggered.has(entry.target)) {
        statsTriggered.add(entry.target);
        entry.target.querySelectorAll('.stat-num[data-target]').forEach(animateCounter);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  // Auto-add fade-in-up to animatable elements
  const animatables = document.querySelectorAll(
    '.value-card, .project-card, .program-card, .team-card, .timeline-item, .commitment, .community-card'
  );
  animatables.forEach((el, i) => {
    el.classList.add('fade-in-up');
    el.style.transitionDelay = `${(i % 4) * 0.08}s`;
    observer.observe(el);
  });

  document.querySelectorAll('.section-title, .section-desc, .about-lead, .manifesto-title').forEach(el => {
    el.classList.add('fade-in-up');
    observer.observe(el);
  });

  // Observe hero stats
  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) counterObserver.observe(heroStats);

  // ---- PROGRESS BAR ANIMATION on scroll ----
  const progressBar = document.getElementById('progress-bar');
  const progressObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          if (progressBar) progressBar.style.width = '2%';
        }, 400);
        progressObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  const progressSection = document.querySelector('.bb100-progress');
  if (progressSection) progressObserver.observe(progressSection);

  // ---- BB100 PROJECT CARD FILTER + PAGINATION ----
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = Array.from(document.querySelectorAll('.project-card'));
  const showMoreBtn  = document.getElementById('show-more-btn');
  const showAllBtn   = document.getElementById('show-all-btn');
  const showingCount = document.getElementById('showing-count');
  const totalCount   = document.getElementById('total-count');
  const gridControls = document.querySelector('.grid-controls');

  let currentFilter = 'all';
  let visibleCount  = CARDS_PER_PAGE;
  let showingAll    = false;

  function getVisible() {
    return projectCards.filter(c =>
      currentFilter === 'all' || c.getAttribute('data-domain') === currentFilter
    );
  }

  function applyFilter() {
    const visible = getVisible();
    const total   = visible.length;

    projectCards.forEach(c => {
      c.classList.add('filtered-out');
      c.style.display = 'none';
    });

    const toShow = showingAll ? visible : visible.slice(0, visibleCount);
    toShow.forEach((c, i) => {
      c.style.display = '';
      c.classList.remove('filtered-out');
      c.style.animationDelay = `${(i % CARDS_PER_PAGE) * 0.04}s`;
    });

    // Update counter text
    const displayed = toShow.length;
    if (showingCount) showingCount.textContent = displayed;
    if (totalCount)   totalCount.textContent   = total;

    // Show/hide controls
    if (gridControls) {
      const hasMore = !showingAll && total > displayed;
      gridControls.style.display = (total <= CARDS_PER_PAGE) ? 'none' : 'flex';
      if (showMoreBtn) showMoreBtn.style.display = hasMore ? '' : 'none';
      if (showAllBtn)  showAllBtn.textContent = showingAll ? 'Show Less' : 'Show All';
    }
  }

  // Compute per-category counts for badge labels
  ['all','digital','iot','engineering','ai'].forEach(key => {
    const el = document.getElementById(`fc-${key}`);
    if (!el) return;
    const count = key === 'all'
      ? projectCards.length
      : projectCards.filter(c => c.getAttribute('data-domain') === key).length;
    el.textContent = count;
  });

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.getAttribute('data-filter');
      visibleCount  = CARDS_PER_PAGE;
      showingAll    = false;
      applyFilter();
    });
  });

  showMoreBtn?.addEventListener('click', () => {
    visibleCount += CARDS_PER_PAGE;
    applyFilter();
    // Scroll slightly so new cards come into view
    const grid = document.getElementById('projects-grid');
    if (grid) {
      const lastVisible = getVisible().slice(0, visibleCount).at(-1);
      if (lastVisible) lastVisible.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  showAllBtn?.addEventListener('click', () => {
    showingAll = !showingAll;
    if (!showingAll) visibleCount = CARDS_PER_PAGE;
    applyFilter();
  });

  // Run on load
  applyFilter();

  // ---- CONTACT FORM ----
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');
  const formSubmit = document.getElementById('form-submit');

  contactForm?.addEventListener('submit', (e) => {
    const name = document.getElementById('cf-name')?.value.trim();
    const email = document.getElementById('cf-email')?.value.trim();
    if (!name || !email) {
      e.preventDefault(); // Only prevent if invalid
      // Shake invalid fields
      [document.getElementById('cf-name'), document.getElementById('cf-email')].forEach(f => {
        if (f && !f.value.trim()) {
          f.style.borderColor = '#ff6060';
          f.style.boxShadow = '0 0 0 3px rgba(255,96,96,0.15)';
          setTimeout(() => {
            f.style.borderColor = '';
            f.style.boxShadow = '';
          }, 2000);
        }
      });
      return;
    }
    // Let the native mailto: action take over
    setTimeout(() => {
      contactForm.reset();
    }, 100);
  });

  // ---- BINARY RAIN BACKGROUND (subtle hero overlay) ----
  function renderBinaryBits() {
    const heroBg = document.querySelector('.hero-bg-grid');
    if (!heroBg) return;
    // Floating binary spans in hero area
    const container = document.createElement('div');
    container.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none;';
    const bits = '010110100111001010110';
    for (let i = 0; i < 12; i++) {
      const span = document.createElement('span');
      const bit = bits[Math.floor(Math.random() * bits.length)];
      span.textContent = bit;
      span.style.cssText = `
        position:absolute;
        font-family: 'JetBrains Mono', monospace;
        font-size: ${Math.random() * 14 + 9}px;
        color: rgba(0,86,210,${Math.random() * 0.12 + 0.04});
        top: ${Math.random() * 100}%;
        left: ${Math.random() * 100}%;
        animation: binary-fade ${Math.random() * 4 + 3}s ease-in-out infinite;
        animation-delay: ${Math.random() * 4}s;
      `;
      container.appendChild(span);
    }
    heroBg.after(container);
  }
  renderBinaryBits();

  // ---- SMOOTH SCROLL POLYFILL for older browsers ----
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ---- TYPING EFFECT ON HERO TAGLINE ----
  const tagline = document.querySelector('.hero-tagline');
  if (tagline) {
    const text = tagline.textContent;
    tagline.textContent = '';
    let idx = 0;
    function type() {
      if (idx < text.length) {
        tagline.textContent += text[idx++];
        setTimeout(type, 45);
      }
    }
    setTimeout(type, 1200);
  }

  // ---- CURSOR GLOW (desktop only) ----
  if (window.matchMedia('(pointer: fine)').matches) {
    const glow = document.createElement('div');
    glow.style.cssText = `
      position: fixed;
      width: 400px; height: 400px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(0,86,210,0.05) 0%, transparent 70%);
      pointer-events: none;
      z-index: 0;
      transform: translate(-50%, -50%);
      transition: left 0.15s ease, top 0.15s ease;
    `;
    document.body.appendChild(glow);
    document.addEventListener('mousemove', (e) => {
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
    });
  }

  // ---- SPIN ICON STYLE ----
  const style = document.createElement('style');
  style.textContent = `
    .spin-icon { animation: spin 0.8s linear infinite; }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .active-nav { color: var(--text-primary) !important; }
  `;
  document.head.appendChild(style);

});
