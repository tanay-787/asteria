/* ==========================================================================
   ASTERIA SCRIMS — COMPETITIVE GRIND
   Landing Page Interactions
   ========================================================================== */

;(function () {
  'use strict';

  /* ======================================================================
     1. UTILITIES
     ====================================================================== */

  /**
   * Debounce a function call.
   */
  function debounce(fn, delay) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  /**
   * EaseOutExpo for number animations.
   */
  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  /* ======================================================================
     2. COUNTDOWN TIMER
     ====================================================================== */

  const TARGET_DATE = new Date('2026-08-20T18:00:00+05:30').getTime();

  const countEls = {
    days:  document.getElementById('countDays'),
    hours: document.getElementById('countHours'),
    mins:  document.getElementById('countMins'),
    secs:  document.getElementById('countSecs'),
  };

  function updateCountdown() {
    const now   = Date.now();
    const diff  = TARGET_DATE - now;

    if (diff <= 0) {
      // Show LIVE state
      Object.values(countEls).forEach(el => {
        if (el) el.textContent = '🔥';
      });
      const prefix = document.querySelector('.countdown-prefix');
      if (prefix) prefix.textContent = 'WE ARE LIVE';
      return;
    }

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);

    setCountDigit(countEls.days,  String(d).padStart(2, '0'));
    setCountDigit(countEls.hours, String(h).padStart(2, '0'));
    setCountDigit(countEls.mins,  String(m).padStart(2, '0'));
    setCountDigit(countEls.secs,  String(s).padStart(2, '0'));
  }

  function setCountDigit(el, value) {
    if (!el) return;
    if (el.textContent !== value) {
      el.textContent = value;
      el.classList.remove('tick');
      // Force reflow to restart animation
      void el.offsetWidth;
      el.classList.add('tick');
    }
  }

  /* ======================================================================
     3. SCROLL REVEAL (IntersectionObserver)
     ====================================================================== */

  function initScrollReveal() {
    const revealEls = document.querySelectorAll('[data-reveal]');
    if (!revealEls.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px',
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ======================================================================
     4. NAVIGATION BAR — SCROLL BEHAVIOR
     ====================================================================== */

  const navBar = document.getElementById('navBar');

  function handleNavScroll() {
    if (!navBar) return;
    if (window.scrollY > 100) {
      navBar.classList.add('nav-scrolled');
    } else {
      navBar.classList.remove('nav-scrolled');
    }
  }

  /* Smooth scroll for all anchor links */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return; // skip placeholder
        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ======================================================================
     5. SCROLL PROGRESS BAR
     ====================================================================== */

  const progressBar = document.getElementById('scrollProgress');

  function updateScrollProgress() {
    if (!progressBar) return;
    const scrollTop     = window.scrollY;
    const docHeight     = document.documentElement.scrollHeight;
    const winHeight     = window.innerHeight;
    const scrollPercent = (scrollTop / (docHeight - winHeight)) * 100;
    progressBar.style.width = Math.min(scrollPercent, 100) + '%';
  }

  /* ======================================================================
     6. PARALLAX HERO (Desktop only)
     ====================================================================== */

  const heroContent = document.querySelector('.hero-content');
  let ticking = false;

  function handleParallax() {
    if (window.innerWidth <= 768 || !heroContent) return;
    const scroll = window.scrollY;
    heroContent.style.transform = `translateY(${scroll * 0.3}px)`;
    heroContent.style.opacity = Math.max(1 - scroll / 800, 0);
  }

  /* ======================================================================
     7. NUMBER COUNTER ANIMATION
     ====================================================================== */

  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((el) => observer.observe(el));
  }

  function animateCounter(el) {
    const target   = parseInt(el.getAttribute('data-count'), 10);
    const duration = 1500; // ms
    const start    = performance.now();

    function step(timestamp) {
      const elapsed  = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = easeOutExpo(progress);
      const current  = Math.round(eased * target);

      el.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  /* ======================================================================
     8. CTA BUTTON — RIPPLE & PLACEHOLDER HANDLING
     ====================================================================== */

  function initCTA() {
    const ctaBtn = document.getElementById('ctaWhatsapp');
    if (!ctaBtn) return;

    ctaBtn.addEventListener('click', (e) => {
      // Ripple effect
      const rect = ctaBtn.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.classList.add('ripple');
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top  = (e.clientY - rect.top - size / 2) + 'px';
      ctaBtn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());

      // Placeholder handling
      const href = ctaBtn.getAttribute('href');
      if (href === '#' || !href) {
        e.preventDefault();
        showToast('Waitlist opening soon! Stay tuned for updates. 🔥');
      }
    });
  }

  /* ======================================================================
     9. TOAST NOTIFICATION
     ====================================================================== */

  function showToast(message) {
    // Remove existing toast
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;

    // Styles
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '2rem',
      left: '50%',
      transform: 'translateX(-50%) translateY(20px)',
      background: '#18181f',
      color: '#e8e4d9',
      fontFamily: "'Inter', sans-serif",
      fontSize: '0.9rem',
      padding: '1rem 2rem',
      border: '1px solid rgba(201, 168, 76, 0.3)',
      zIndex: '200',
      opacity: '0',
      transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
      maxWidth: '90vw',
      textAlign: 'center',
    });

    document.body.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    // Auto dismiss
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(20px)';
      setTimeout(() => toast.remove(), 400);
    }, 3000);
  }

  /* ======================================================================
     10. HERO LOGO EASTER EGG (2-second hover glow)
     ====================================================================== */

  function initLogoEasterEgg() {
    const logo = document.getElementById('heroLogo');
    if (!logo) return;

    let hoverTimer;

    logo.addEventListener('mouseenter', () => {
      hoverTimer = setTimeout(() => {
        logo.classList.add('glow-pulse');
        logo.addEventListener('animationend', () => {
          logo.classList.remove('glow-pulse');
        }, { once: true });
      }, 2000);
    });

    logo.addEventListener('mouseleave', () => {
      clearTimeout(hoverTimer);
    });
  }

  /* ======================================================================
     11. KEYBOARD SHORTCUT (G + G → scroll to CTA)
     ====================================================================== */

  function initKeyboardShortcut() {
    let lastG = 0;

    document.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() === 'g') {
        const now = Date.now();
        if (now - lastG < 500) {
          const joinSection = document.getElementById('join');
          if (joinSection) {
            joinSection.scrollIntoView({ behavior: 'smooth' });
          }
          lastG = 0;
        } else {
          lastG = now;
        }
      }
    });
  }

  /* ======================================================================
     12. COMBINED SCROLL HANDLER
     ====================================================================== */

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      handleNavScroll();
      updateScrollProgress();
      handleParallax();
      ticking = false;
    });
  }

  /* ======================================================================
     13. INITIALIZATION
     ====================================================================== */

  function init() {
    // Start countdown immediately
    updateCountdown();
    setInterval(updateCountdown, 1000);

    // Page load sequence
    setTimeout(() => {
      document.body.classList.add('loaded');

      // Initialize everything after reveal
      setTimeout(() => {
        initScrollReveal();
        initCounters();
        initSmoothScroll();
        initCTA();
        initLogoEasterEgg();
        initKeyboardShortcut();

        // Scroll handler
        window.addEventListener('scroll', onScroll, { passive: true });

        // Initial calls
        handleNavScroll();
        updateScrollProgress();
      }, 300);
    }, 200);
  }

  // Boot
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
