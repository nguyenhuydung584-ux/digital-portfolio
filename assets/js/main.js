/* Digital Portfolio Interactive Scripts — Accessible & Lightweight */
(function () {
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

  // 3. Accessible Image Lightbox with focus restoration
  const zoomImgs = document.querySelectorAll('.evidence-figure img');
  if (zoomImgs.length > 0) {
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

    const close = () => {
      lb.classList.remove('open');
      if (lastTrigger) lastTrigger.focus();
    };
    closeBtn.addEventListener('click', close);
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lb.classList.contains('open')) close();
    });

    zoomImgs.forEach((img) => {
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      const openImg = () => {
        lastTrigger = img;
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        const fig = img.closest('.evidence-figure');
        const cap = fig ? fig.querySelector('.evidence-caption span') : null;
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

  // 4. Copy-to-clipboard buttons with accessible live feedback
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

  // 5. Subtle TOC Scrollspy on detail pages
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
