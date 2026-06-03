/**
 * ============================================================
 *  CYBORG LANDING PAGE — Main JavaScript
 *  Pure vanilla JS · No dependencies · Production-ready
 * ============================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  /* -------------------------------------------------------
   *  0. REDUCED-MOTION PREFERENCE
   * ------------------------------------------------------- */
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  /* -------------------------------------------------------
   *  UTILITY HELPERS
   * ------------------------------------------------------- */

  /** Debounce – limits how often `fn` fires. */
  const debounce = (fn, delay = 15) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  };

  /** Throttle via rAF – one call per animation frame. */
  const rafThrottle = (fn) => {
    let ticking = false;
    return (...args) => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        fn(...args);
        ticking = false;
      });
    };
  };

  /** Format a number with commas: 12345 → "12,345" */
  const formatNumber = (n) => Math.round(n).toLocaleString('en-US');

  /** Ease-out quart curve */
  const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

  /** Clamp a value between min and max */
  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

  /* -------------------------------------------------------
   *  1. NAVBAR SCROLL EFFECT
   * ------------------------------------------------------- */
  const navbar = document.querySelector('.navbar');

  const handleNavbarScroll = () => {
    if (!navbar) return;
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', rafThrottle(handleNavbarScroll), {
    passive: true,
  });
  // Run once on load in case page is already scrolled
  handleNavbarScroll();

  /* -------------------------------------------------------
   *  2. MOBILE NAVIGATION
   * ------------------------------------------------------- */
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navLinks.classList.toggle('active');
    });

    // Close menu when any link inside is clicked
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navLinks.classList.remove('active');
      });
    });
  }

  /* -------------------------------------------------------
   *  3. SMOOTH SCROLL (with fixed-navbar offset)
   * ------------------------------------------------------- */
  const NAVBAR_OFFSET = 80;

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return; // skip bare "#"

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const top =
        target.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET;

      if (prefersReducedMotion) {
        window.scrollTo({ top });
      } else {
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* -------------------------------------------------------
   *  4. SCROLL-REVEAL ANIMATIONS (IntersectionObserver)
   * ------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');

  if (revealElements.length) {
    if (prefersReducedMotion) {
      // Show everything immediately – no animation
      revealElements.forEach((el) => el.classList.add('active'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('active');
              revealObserver.unobserve(entry.target); // animate only once
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
      );

      revealElements.forEach((el) => revealObserver.observe(el));
    }
  }

  /* -------------------------------------------------------
   *  5. ANIMATED COUNTERS (Statistics Section)
   * ------------------------------------------------------- */
  const statNumbers = document.querySelectorAll('.stat-number');
  const COUNTER_DURATION = 2000; // ms

  /**
   * Animate a single counter from 0 → data-target.
   * Respects reduced-motion by skipping the animation.
   */
  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.target) || 0;
    const suffix = el.dataset.suffix || '';

    if (prefersReducedMotion) {
      el.textContent = formatNumber(target) + suffix;
      return;
    }

    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const progress = clamp(elapsed / COUNTER_DURATION, 0, 1);
      const eased = easeOutQuart(progress);
      const current = eased * target;

      el.textContent = formatNumber(current) + suffix;

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  };

  if (statNumbers.length) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    statNumbers.forEach((el) => counterObserver.observe(el));
  }

  /* -------------------------------------------------------
   *  6. ENHANCEMENT CARDS — 3D TILT + GLOW
   * ------------------------------------------------------- */
  const MAX_TILT = 10; // degrees

  document.querySelectorAll('.enhancement-card').forEach((card) => {
    if (prefersReducedMotion) return; // skip for a11y

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // cursor x inside card
      const y = e.clientY - rect.top;  // cursor y inside card
      const cx = rect.width / 2;
      const cy = rect.height / 2;

      // Normalise -1 → 1
      const dx = (x - cx) / cx;
      const dy = (y - cy) / cy;

      const rotateX = -dy * MAX_TILT; // tilt around X based on vertical offset
      const rotateY = dx * MAX_TILT;  // tilt around Y based on horizontal offset

      card.style.transform =
        `perspective(800px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.03, 1.03, 1.03)`;

      // Dynamic glow that follows the cursor
      card.style.setProperty(
        '--glow-x',
        `${((x / rect.width) * 100).toFixed(1)}%`
      );
      card.style.setProperty(
        '--glow-y',
        `${((y / rect.height) * 100).toFixed(1)}%`
      );
      card.style.setProperty('--glow-opacity', '1');
    });

    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.5s ease, --glow-opacity 0.5s ease';
      card.style.transform =
        'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      card.style.setProperty('--glow-opacity', '0');

      // Remove inline transition after it completes so mousemove stays snappy
      setTimeout(() => {
        card.style.transition = '';
      }, 500);
    });
  });

  /* -------------------------------------------------------
   *  7. NEURAL SCANNER SIMULATION
   * ------------------------------------------------------- */
  const scanBtn = document.querySelector('.scan-btn');
  const scannerDisplay = document.querySelector('.scanner-display');
  const scannerProgress = document.querySelector('.scanner-progress');
  const scannerStatus = document.querySelector('.scanner-status');
  const scannerResults = document.querySelectorAll('.scanner-result');

  const SCAN_STAGES = [
    { text: 'INITIALIZING...', pct: 10 },
    { text: 'SCANNING NEURAL PATHWAYS...', pct: 35 },
    { text: 'ANALYZING CYBERNETIC NODES...', pct: 65 },
    { text: 'MAPPING SYNAPTIC CONNECTIONS...', pct: 90 },
    { text: 'SCAN COMPLETE', pct: 100 },
  ];
  const SCAN_TOTAL_MS = 4000;
  const STAGE_INTERVAL = SCAN_TOTAL_MS / SCAN_STAGES.length; // 800ms each

  if (scanBtn) {
    scanBtn.addEventListener('click', () => {
      // Prevent re-triggering while running
      if (scanBtn.disabled) return;
      scanBtn.disabled = true;

      // Reset UI
      scannerDisplay?.classList.add('active');
      if (scannerProgress) scannerProgress.style.width = '0%';
      if (scannerStatus) scannerStatus.textContent = '';
      scannerResults.forEach((r) => {
        r.classList.remove('active');
        r.style.opacity = '0';
      });

      // Walk through stages
      SCAN_STAGES.forEach((stage, i) => {
        setTimeout(() => {
          if (scannerStatus) scannerStatus.textContent = stage.text;
          if (scannerProgress) {
            scannerProgress.style.transition = `width ${STAGE_INTERVAL}ms linear`;
            scannerProgress.style.width = `${stage.pct}%`;
          }
        }, i * STAGE_INTERVAL);
      });

      // After scan completes, reveal results one by one
      const revealDelay = SCAN_TOTAL_MS + 200;
      scannerResults.forEach((result, i) => {
        setTimeout(() => {
          // Random compatibility score 60–99%
          const score = Math.floor(Math.random() * 40) + 60;
          const scoreEl = result.querySelector('.result-score');
          if (scoreEl) scoreEl.textContent = `${score}%`;

          result.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
          result.style.opacity = '1';
          result.classList.add('active');
        }, revealDelay + i * 300);
      });

      // Re-enable button after everything finishes
      const totalTime = revealDelay + scannerResults.length * 300 + 400;
      setTimeout(() => {
        scanBtn.disabled = false;
      }, totalTime);
    });
  }

  /* -------------------------------------------------------
   *  8. PARALLAX-LITE EFFECT (Hero)
   * ------------------------------------------------------- */
  const parallaxLayers = document.querySelectorAll('[data-parallax-speed]');

  if (parallaxLayers.length && !prefersReducedMotion) {
    const handleParallax = () => {
      const scrollY = window.scrollY;
      parallaxLayers.forEach((layer) => {
        const speed = parseFloat(layer.dataset.parallaxSpeed) || 0.3;
        const yOffset = -(scrollY * speed).toFixed(2);
        layer.style.transform = `translate3d(0, ${yOffset}px, 0)`;
      });
    };

    window.addEventListener('scroll', rafThrottle(handleParallax), {
      passive: true,
    });
  }

  /* -------------------------------------------------------
   *  9. TYPING EFFECT (Hero Subtitle)
   * ------------------------------------------------------- */
  const heroSubtitle = document.querySelector('.hero-subtitle');

  if (heroSubtitle) {
    const fullText = heroSubtitle.dataset.text || heroSubtitle.textContent;
    heroSubtitle.textContent = ''; // clear initially
    heroSubtitle.style.borderRight = '2px solid #00F5FF'; // blinking cursor

    const typeSpeed = prefersReducedMotion ? 0 : 50; // instant if reduced motion
    let charIndex = 0;

    const startTyping = () => {
      if (charIndex < fullText.length) {
        heroSubtitle.textContent += fullText[charIndex];
        charIndex++;
        setTimeout(startTyping, typeSpeed);
      } else {
        // Cursor blink class (CSS handles the animation)
        heroSubtitle.classList.add('typed');
      }
    };

    // Trigger when hero section enters viewport
    const heroSection = document.querySelector('.hero') || heroSubtitle.closest('section');
    if (heroSection) {
      const typingObserver = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            startTyping();
            typingObserver.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      typingObserver.observe(heroSection);
    } else {
      // Fallback: just start immediately
      startTyping();
    }
  }

  /* -------------------------------------------------------
   *  10. ACTIVE NAV-LINK HIGHLIGHTING
   * ------------------------------------------------------- */
  const sections = document.querySelectorAll('section[id]');
  const navLinkItems = document.querySelectorAll('.nav-links a');

  if (sections.length && navLinkItems.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinkItems.forEach((link) => {
              link.classList.toggle(
                'active',
                link.getAttribute('href') === `#${id}`
              );
            });
          }
        });
      },
      {
        threshold: 0.25,
        rootMargin: `-${NAVBAR_OFFSET}px 0px -40% 0px`,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* -------------------------------------------------------
   *  11. PARTICLE / GRID BACKGROUND (Canvas in Hero)
   * ------------------------------------------------------- */
  const heroCanvas = document.querySelector('.hero-particles');

  if (heroCanvas && !prefersReducedMotion) {
    const ctx = heroCanvas.getContext('2d');
    const PARTICLE_COUNT = 60; // keep modest for perf
    const CONNECTION_DIST = 130;
    const NEON_CYAN = 'rgba(0, 245, 255,'; // alpha appended later
    let particles = [];
    let animId;

    /** Resize canvas to match parent */
    const resizeCanvas = () => {
      const parent = heroCanvas.parentElement || document.body;
      heroCanvas.width = parent.offsetWidth;
      heroCanvas.height = parent.offsetHeight;
    };

    /** Create a single particle */
    const createParticle = () => ({
      x: Math.random() * heroCanvas.width,
      y: Math.random() * heroCanvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 2 + 1,
    });

    /** Initialise particle array */
    const initParticles = () => {
      particles = Array.from({ length: PARTICLE_COUNT }, createParticle);
    };

    /** Main draw loop */
    const drawParticles = () => {
      ctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);

      // Update & draw each particle
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around edges
        if (p.x < 0) p.x = heroCanvas.width;
        if (p.x > heroCanvas.width) p.x = 0;
        if (p.y < 0) p.y = heroCanvas.height;
        if (p.y > heroCanvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${NEON_CYAN} 0.7)`;
        ctx.fill();
      });

      // Draw connecting lines between nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < CONNECTION_DIST) {
            const alpha = (1 - dist / CONNECTION_DIST) * 0.25;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `${NEON_CYAN} ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(drawParticles);
    };

    // Bootstrap
    resizeCanvas();
    initParticles();
    drawParticles();

    // Debounced resize handler – rebuild particles for new dimensions
    window.addEventListener(
      'resize',
      debounce(() => {
        resizeCanvas();
        initParticles();
      }, 200)
    );

    // Pause when canvas is off-screen to save GPU cycles
    const canvasObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!animId) drawParticles();
        } else {
          cancelAnimationFrame(animId);
          animId = null;
        }
      },
      { threshold: 0 }
    );
    canvasObserver.observe(heroCanvas);
  }

  /* -------------------------------------------------------
   *  12. (Reduced-motion handled inline above – see §0)
   * ------------------------------------------------------- */

  /* -------------------------------------------------------
   *  13. CTA BUTTON RIPPLE EFFECT
   * ------------------------------------------------------- */
  document.querySelectorAll('.cta-button').forEach((btn) => {
    btn.addEventListener('click', function (e) {
      if (prefersReducedMotion) return;

      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);

      ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${e.clientX - rect.left - size / 2}px;
        top: ${e.clientY - rect.top - size / 2}px;
        background: rgba(0, 245, 255, 0.35);
        border-radius: 50%;
        transform: scale(0);
        animation: cyborg-ripple 0.6s ease-out forwards;
        pointer-events: none;
      `;

      // Ensure parent is positioned so the ripple layers correctly
      btn.style.position = 'relative';
      btn.style.overflow = 'hidden';

      btn.appendChild(ripple);

      // Cleanup after animation
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });

  // Inject the ripple keyframes once into <head>
  if (!prefersReducedMotion) {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes cyborg-ripple {
        to {
          transform: scale(4);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }

  /* -------------------------------------------------------
   *  OPTIONAL: BACK-TO-TOP VISIBILITY
   *  (If a .back-to-top element exists, show/hide it)
   * ------------------------------------------------------- */
  const backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    window.addEventListener(
      'scroll',
      rafThrottle(() => {
        backToTop.classList.toggle('visible', window.scrollY > 600);
      }),
      { passive: true }
    );

    backToTop.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  /* -------------------------------------------------------
   *  CONSOLE SIGNATURE  🤖
   * ------------------------------------------------------- */
  console.log(
    '%c⚡ CYBORG Systems Online ⚡',
    'color: #00F5FF; font-size: 16px; font-weight: bold; text-shadow: 0 0 8px #00F5FF;'
  );
});
