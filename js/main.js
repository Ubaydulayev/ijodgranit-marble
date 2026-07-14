document.addEventListener('DOMContentLoaded', () => {
  if (window.__pietraInitialized) return;
  window.__pietraInitialized = true;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header scroll state ---------- */
  const header = document.getElementById('header');
  const progressBar = document.getElementById('progressBar');

  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 40);
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    progressBar.style.width = progress + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  const burger = document.getElementById('burger');
  const mobileNav = document.getElementById('mobileNav');
  burger.addEventListener('click', () => {
    burger.classList.toggle('is-open');
    mobileNav.classList.toggle('is-open');
  });
  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      burger.classList.remove('is-open');
      mobileNav.classList.remove('is-open');
    });
  });

  /* ---------- Scroll cue ---------- */
  document.getElementById('scrollCue').addEventListener('click', () => {
    document.getElementById('projects').scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------- GSAP setup ---------- */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    if (prefersReducedMotion) {
      gsap.set('.reveal, .reveal-inner', { opacity: 1, y: 0 });
    } else {
      /* Hero entrance */
      const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      heroTl
        .to('.hero .kicker.reveal', { opacity: 1, y: 0, duration: 0.7 }, 0.1)
        .to('.hero__title .reveal-inner', {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.12
        }, 0.2)
        .fromTo('.hero__title .reveal-inner', { y: 40 }, { y: 0, duration: 0.9, stagger: 0.12 }, 0.2)
        .to('.hero__subtext.reveal', { opacity: 1, y: 0, duration: 0.7 }, 0.55)
        .to('.hero__img', { scale: 1, duration: 1.6, ease: 'power2.out' }, 0);

      /* All ScrollTrigger-position-dependent setup is deferred until web
         fonts (Bodoni Moda / Jost) have actually loaded — creating these
         before that measures against fallback-font layout, and the later
         reflow desyncs every trigger's start/end position permanently for
         any that already fired. */
      const setupScrollAnimations = () => {
        /* Stagger cards within grids (must run before the generic reveal
           loop so its container children can be excluded — otherwise two
           competing GSAP tweens fight over the same opacity/transform and
           the item gets stuck invisible) */
        const staggerGroups = ['.service-grid', '.process-grid', '.project-list'];
        const staggerContainers = staggerGroups
          .map(sel => document.querySelector(sel))
          .filter(Boolean);

        /* Generic reveal for everything else */
        const revealTargets = gsap.utils.toArray('.reveal').filter(el => {
          if (el.closest('.hero')) return false;
          if (staggerContainers.includes(el.parentElement)) return false;
          return true;
        });
        revealTargets.forEach((el) => {
          gsap.fromTo(el, { opacity: 0, y: 24 }, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              toggleActions: 'play none none none'
            }
          });
        });

        /* Stagger cards within grids */
        staggerGroups.forEach(sel => {
          const container = document.querySelector(sel);
          if (!container) return;
          const items = container.children;
          gsap.fromTo(items,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: 'expo.out',
              stagger: 0.12,
              scrollTrigger: {
                trigger: container,
                start: 'top 85%',
                toggleActions: 'play none none none'
              }
            }
          );
        });

        /* Parallax hero image */
        gsap.to('[data-parallax]', {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        });

        /* Subtle parallax about image */
        gsap.to('[data-parallax-slow]', {
          yPercent: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: '.about',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.5
          }
        });
      };

      /* window 'load' (fires after every image + font has actually
         finished) is the only reliable signal here — document.fonts.ready
         can resolve before the real webfont swap has reflowed text,
         which left triggers measured against fallback-font layout and
         several of them firing immediately on creation. */
      if (document.readyState === 'complete') {
        setupScrollAnimations();
      } else {
        window.addEventListener('load', setupScrollAnimations, { once: true });
      }
    }

    /* ---------- Animated counters ---------- */
    document.querySelectorAll('.stat__num').forEach(el => {
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const counter = { val: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          gsap.to(counter, {
            val: target,
            duration: prefersReducedMotion ? 0 : 1.6,
            ease: 'power1.out',
            onUpdate: () => {
              el.textContent = Math.round(counter.val) + suffix;
            }
          });
        }
      });
    });
  } else {
    /* Fallback: no GSAP available, just show content */
    document.querySelectorAll('.reveal, .reveal-inner').forEach(el => {
      el.style.opacity = 1;
      el.style.transform = 'none';
    });
    document.querySelectorAll('.stat__num').forEach(el => {
      el.textContent = el.dataset.count + (el.dataset.suffix || '');
    });
  }

  /* ---------- Smooth anchor scroll for nav links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      }
    });
  });
});
