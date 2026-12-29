/* Digital Portfolio Interactive Scripts */
(function () {
  // 1. Reading progress bar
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

  // 2. Mobile nav toggle
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav-links');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // 3. Image Lightbox for evidence figures
  const zoomImgs = document.querySelectorAll('.evidence-figure img');
  if (zoomImgs.length > 0) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = `
      <button class="lightbox-close" aria-label="Đóng ảnh">&times;</button>
      <div class="lightbox-inner">
        <img src="" alt="">
        <div class="lightbox-cap"></div>
      </div>
    `;
    document.body.appendChild(lb);

    const lbImg = lb.querySelector('img');
    const lbCap = lb.querySelector('.lightbox-cap');
    const closeBtn = lb.querySelector('.lightbox-close');

    const close = () => lb.classList.remove('open');
    closeBtn.addEventListener('click', close);
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

    zoomImgs.forEach((img) => {
      img.addEventListener('click', () => {
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        const fig = img.closest('.evidence-figure');
        const cap = fig ? fig.querySelector('.evidence-caption span') : null;
        lbCap.textContent = cap ? cap.textContent : img.alt;
        lb.classList.add('open');
      });
    });
  }

  // 4. Copy-to-clipboard buttons
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const box = btn.closest('.code-box');
      const pre = box ? box.querySelector('pre') : null;
      if (!pre) return;
      try {
        await navigator.clipboard.writeText(pre.innerText.trim());
        const old = btn.textContent;
        btn.textContent = 'Đã sao chép ✓';
        setTimeout(() => { btn.textContent = old; }, 1800);
      } catch (_) {
        btn.textContent = 'Không thể sao chép';
      }
    });
  });
})();
