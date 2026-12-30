/* Digital Portfolio Interactive Scripts — Accessible + React Bits Motion Layer */
(function () {
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Reading progress indicator
  const bar = document.querySelector('.read-progress');
  if (bar) {
    window.addEventListener('scroll', () => {
      const h = document.documentElement;
      const scrolled = h.scrollTop || document.body.scrollTop;
      const max = (h.scrollHeight || document.body.scrollHeight) - h.clientHeight;
      const pct = max > 0 ? Math.min(100, (scrolled / max) * 100) : 0;
      bar.style.width = pct + '%';
    }, { passive: true });
  }

  // 2. Mobile navigation menu
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav-links');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // 3. React Bits-inspired DotGrid in Hero (positioned strictly inside .hero, low-cost 2D canvas)
  const hero = document.querySelector('.hero');
  if (hero) {
    const canvas = document.createElement('canvas');
    canvas.className = 'rb-dotgrid';
    canvas.setAttribute('aria-hidden', 'true');
    hero.insertBefore(canvas, hero.firstChild);
    const ctx = canvas.getContext('2d');

    if (ctx) {
      let width = 0;
      let height = 0;
      const gap = 28;
      const pointer = { x: -9999, y: -9999, active: false };
      let rafId = null;

      const draw = () => {
        rafId = null;
        ctx.clearRect(0, 0, width, height);
        const radius = 140;
        for (let y = 18; y < height; y += gap) {
          for (let x = 18; x < width; x += gap) {
            let dotR = 1.1;
            let alpha = 0.14;
            let dx = 0;
            let dy = 0;
            if (pointer.active && !prefersReduced) {
              const rx = x - pointer.x;
              const ry = y - pointer.y;
              const dist = Math.hypot(rx, ry);
              if (dist < radius && dist > 0.01) {
                const t = 1 - dist / radius;
                dotR = 1.1 + t * 1.6;
                alpha = 0.14 + t * 0.42;
                const push = t * 4.5;
                dx = (rx / dist) * push;
                dy = (ry / dist) * push;
              }
            }
            ctx.fillStyle = `rgba(30, 58, 95, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x + dx, y + dy, dotR, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      };

      const scheduleDraw = () => {
        if (!rafId) rafId = window.requestAnimationFrame(draw);
      };

      const resize = () => {
        const rect = hero.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        width = Math.max(1, Math.floor(rect.width));
        height = Math.max(1, Math.floor(rect.height));
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        draw();
      };

      resize();
      window.addEventListener('resize', resize, { passive: true });
      if (!prefersReduced) {
        hero.addEventListener('pointermove', (e) => {
          const rect = hero.getBoundingClientRect();
          pointer.x = e.clientX - rect.left;
          pointer.y = e.clientY - rect.top;
          pointer.active = true;
          scheduleDraw();
        }, { passive: true });
        hero.addEventListener('pointerleave', () => {
          pointer.active = false;
          scheduleDraw();
        }, { passive: true });
      }
    }
  }

  // 4. React Bits-inspired SplitText word entrance on [data-rb-split]
  document.querySelectorAll('[data-rb-split]').forEach((el) => {
    const raw = el.textContent.trim();
    if (!raw || prefersReduced) return;
    el.setAttribute('aria-label', raw);
    const words = raw.split(/\s+/);
    el.textContent = '';
    words.forEach((word, idx) => {
      const span = document.createElement('span');
      span.className = 'rb-word';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = word;
      span.style.animationDelay = `${idx * 28}ms`;
      el.appendChild(span);
      if (idx < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  // 5. React Bits-inspired one-shot CountUp on [data-rb-count]
  if (!prefersReduced) {
    document.querySelectorAll('[data-rb-count]').forEach((el) => {
      const target = parseInt(el.getAttribute('data-rb-count'), 10);
      const suffix = el.getAttribute('data-rb-suffix') || '';
      if (Number.isNaN(target)) return;
      const duration = 680;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.max(1, Math.round(eased * target));
        el.textContent = `${val}${suffix}`;
        if (p < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = `${target}${suffix}`;
        }
      };
      window.requestAnimationFrame(step);
    });
  }

  // 6. React Bits-inspired SpotlightCard hover glow on .project-card
  if (!prefersReduced) {
    document.querySelectorAll('.project-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', `${(e.clientX - r.left).toFixed(1)}px`);
        card.style.setProperty('--spot-y', `${(e.clientY - r.top).toFixed(1)}px`);
        card.style.setProperty('--spot-o', '1');
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--spot-o', '0');
      }, { passive: true });
    });
  }

  // 7. React Bits-inspired FadeContent scroll entrance (once, staggered)
  const fadeEls = document.querySelectorAll('[data-rb-fade]');
  if (fadeEls.length > 0) {
    if (prefersReduced || !('IntersectionObserver' in window)) {
      fadeEls.forEach((el) => el.classList.add('is-in'));
    } else {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = parseInt(entry.target.getAttribute('data-rb-stagger') || '0', 10);
            entry.target.style.transitionDelay = `${Math.min(idx, 5) * 45}ms`;
            entry.target.classList.add('is-in');
            obs.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      fadeEls.forEach((el) => obs.observe(el));
    }
  }

  // 8. Accessible Lightbox + React Bits-inspired FocusLens optical loupe on .evidence-figure
  const figures = document.querySelectorAll('.evidence-figure');
  if (figures.length > 0) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Xem phóng to ảnh minh chứng');
    lb.innerHTML = `
      <button class="lightbox-close" type="button" aria-label="Đóng khung xem ảnh">&times;</button>
      <div class="lightbox-inner">
        <img src="" alt="">
        <div class="lightbox-cap"></div>
      </div>
    `;
    document.body.appendChild(lb);

    const lbImg = lb.querySelector('img');
    const lbCap = lb.querySelector('.lightbox-cap');
    const closeBtn = lb.querySelector('.lightbox-close');
    let lastTrigger = null;

    const closeLb = () => {
      lb.classList.remove('open');
      if (lastTrigger) lastTrigger.focus();
    };
    closeBtn.addEventListener('click', closeLb);
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (lb.classList.contains('open')) closeLb();
        document.querySelectorAll('.lens-toggle[aria-pressed="true"]').forEach((btn) => btn.click());
      }
    });

    figures.forEach((fig) => {
      const img = fig.querySelector('img');
      if (!img) return;

      // Wrap image in .figure-stage for FocusLens
      const stage = document.createElement('div');
      stage.className = 'figure-stage';
      img.parentNode.insertBefore(stage, img);
      stage.appendChild(img);

      const lens = document.createElement('div');
      lens.className = 'rb-lens';
      lens.setAttribute('aria-hidden', 'true');
      stage.appendChild(lens);

      let lensOn = false;
      const zoom = 2.2;

      const updateLens = (clientX, clientY) => {
        const rect = img.getBoundingClientRect();
        const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
        const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
        lens.style.left = `${x}px`;
        lens.style.top = `${y}px`;
        lens.style.backgroundImage = `url("${img.src}")`;
        lens.style.backgroundSize = `${rect.width * zoom}px ${rect.height * zoom}px`;
        const lensHalf = 88;
        lens.style.backgroundPosition = `${-(x * zoom - lensHalf)}px ${-(y * zoom - lensHalf)}px`;
        lens.classList.add('visible');
      };

      // Inject FocusLens toggle button in figcaption
      const caption = fig.querySelector('.evidence-caption');
      if (caption) {
        const actions = document.createElement('div');
        actions.className = 'figure-actions';

        const lensBtn = document.createElement('button');
        lensBtn.type = 'button';
        lensBtn.className = 'lens-toggle';
        lensBtn.setAttribute('aria-pressed', 'false');
        lensBtn.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> Soi chi tiết`;
        lensBtn.addEventListener('click', () => {
          lensOn = !lensOn;
          lensBtn.setAttribute('aria-pressed', String(lensOn));
          stage.classList.toggle('lens-active', lensOn);
          if (!lensOn) lens.classList.remove('visible');
        });

        const existingHint = caption.querySelector('.zoom-hint');
        actions.appendChild(lensBtn);
        if (existingHint) actions.appendChild(existingHint);
        caption.appendChild(actions);
      }

      stage.addEventListener('pointermove', (e) => {
        if (!lensOn) return;
        updateLens(e.clientX, e.clientY);
      }, { passive: true });
      stage.addEventListener('pointerleave', () => {
        lens.classList.remove('visible');
      }, { passive: true });

      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      const openImg = () => {
        if (lensOn) return;
        lastTrigger = img;
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        const cap = fig.querySelector('.evidence-caption span');
        lbCap.textContent = cap ? cap.textContent : img.alt;
        lb.classList.add('open');
        closeBtn.focus();
      };
      img.addEventListener('click', openImg);
      img.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openImg();
        }
      });
    });
  }

  // 9. Copy-to-clipboard buttons
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const box = btn.closest('.code-box');
      const pre = box ? box.querySelector('pre') : null;
      if (!pre) return;
      try {
        await navigator.clipboard.writeText(pre.innerText.trim());
        const old = btn.textContent;
        btn.textContent = 'Đã sao chép';
        setTimeout(() => { btn.textContent = old; }, 1800);
      } catch (_) {
        btn.textContent = 'Không thể sao chép';
      }
    });
  });

  // 10. Subtle TOC Scrollspy on detail pages
  const tocLinks = document.querySelectorAll('.toc-list a[href^="#"]');
  if (tocLinks.length > 0 && 'IntersectionObserver' in window) {
    const sections = Array.from(tocLinks)
      .map((a) => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          tocLinks.forEach((l) => l.classList.remove('is-current'));
          const active = document.querySelector(`.toc-list a[href="#${entry.target.id}"]`);
          if (active) active.classList.add('is-current');
        }
      });
    }, { rootMargin: '-20% 0px -65% 0px' });
    sections.forEach((s) => obs.observe(s));
  }
})();
