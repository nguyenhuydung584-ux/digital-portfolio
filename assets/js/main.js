/* Digital Portfolio Interactive Scripts — Accessible + React Bits Motion Layer + Fontshare Controls */
(function () {
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 0. Fontshare-Inspired Reading Controls (Font Size 15/16/18px + Warm Paper / Foundry Charcoal Toggle)
  const rootEl = document.documentElement;
  const scales = [
    { id: 'default', label: '16px', title: 'Cỡ chữ chuẩn (16px) — Nhấn để tăng lên 18px' },
    { id: 'large', label: '18px', title: 'Cỡ chữ lớn (18px) — Nhấn để thu gọn 15px' },
    { id: 'compact', label: '15px', title: 'Cỡ chữ gọn (15px) — Nhấn để về chuẩn 16px' }
  ];

  const getSaved = (k) => {
    try { return window.localStorage.getItem(k); } catch (_) { return null; }
  };
  const setSaved = (k, v) => {
    try { window.localStorage.setItem(k, v); } catch (_) {}
  };

  const savedScale = getSaved('dp-font-scale');
  const savedTheme = getSaved('dp-theme');
  let scaleIdx = Math.max(0, scales.findIndex((s) => s.id === (savedScale || rootEl.getAttribute('data-font-scale') || 'default')));
  let isFoundry = savedTheme ? savedTheme === 'foundry' : rootEl.getAttribute('data-theme') === 'foundry';

  const applyReadingPrefs = (emitEvent) => {
    const sc = scales[scaleIdx];
    if (sc.id === 'default') rootEl.removeAttribute('data-font-scale');
    else rootEl.setAttribute('data-font-scale', sc.id);

    if (isFoundry) rootEl.setAttribute('data-theme', 'foundry');
    else rootEl.removeAttribute('data-theme');

    const sizeBtn = document.querySelector('[data-font-scale-btn]');
    if (sizeBtn) {
      sizeBtn.innerHTML = `Aa <span class="size-chip">${sc.label}</span>`;
      sizeBtn.setAttribute('aria-label', sc.title);
      sizeBtn.setAttribute('title', sc.title);
      sizeBtn.classList.toggle('is-on', sc.id !== 'default');
    }

    const themeBtn = document.querySelector('[data-theme-toggle]');
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(isFoundry));
      themeBtn.setAttribute('title', isFoundry ? 'Chuyển sang nền Giấy ấm' : 'Chuyển sang nền Than chì Fontshare (#111)');
      themeBtn.classList.toggle('is-on', isFoundry);
      themeBtn.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" stroke="none"/></svg><span>${isFoundry ? 'Giấy ấm' : 'Than chì'}</span>`;
    }

    if (emitEvent) {
      window.dispatchEvent(new CustomEvent('dp-theme-change', { detail: { foundry: isFoundry } }));
    }
  };

  const navContainer = document.querySelector('.nav-links');
  if (navContainer && !navContainer.querySelector('.foundry-controls')) {
    const group = document.createElement('div');
    group.className = 'foundry-controls';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Tùy chỉnh hiển thị đọc hồ sơ');
    group.innerHTML = `
      <button type="button" class="foundry-btn" data-font-scale-btn>Aa <span class="size-chip">16px</span></button>
      <button type="button" class="foundry-btn" data-theme-toggle aria-pressed="false"></button>
    `;
    const cta = navContainer.querySelector('.nav-cta');
    if (cta) navContainer.insertBefore(group, cta);
    else navContainer.appendChild(group);

    group.querySelector('[data-font-scale-btn]').addEventListener('click', () => {
      scaleIdx = (scaleIdx + 1) % scales.length;
      setSaved('dp-font-scale', scales[scaleIdx].id);
      applyReadingPrefs(false);
    });
    group.querySelector('[data-theme-toggle]').addEventListener('click', (e) => {
      const nextFoundry = !isFoundry;
      const commit = () => {
        isFoundry = nextFoundry;
        setSaved('dp-theme', isFoundry ? 'foundry' : 'paper');
        applyReadingPrefs(true);
      };

      if (!prefersReduced && typeof document.startViewTransition === 'function') {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const endR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        const vt = document.startViewTransition(commit);
        vt.ready.then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endR}px at ${x}px ${y}px)`] },
            { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
          );
        }).catch(() => {});
      } else {
        commit();
      }
    });
  }
  applyReadingPrefs(false);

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
            const isDark = document.documentElement.getAttribute('data-theme') === 'foundry';
            ctx.fillStyle = isDark
              ? `rgba(247, 245, 223, ${(alpha * 0.92).toFixed(3)})`
              : `rgba(30, 58, 95, ${alpha.toFixed(3)})`;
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
      window.addEventListener('dp-theme-change', scheduleDraw);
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

  // 9. Copy-to-clipboard buttons (layout-locked + SVG checkmark morph + floating toast)
  let toastEl = null;
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'fps-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = `<svg class="icon icon-check-draw" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><span>${msg}</span>`;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.classList.remove('is-visible'); }, 2200);
  };

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const box = btn.closest('.code-box');
      const pre = box ? box.querySelector('pre') : null;
      if (!pre) return;
      const lockedW = Math.ceil(btn.getBoundingClientRect().width);
      btn.style.minWidth = `${lockedW}px`;
      const oldHTML = btn.innerHTML;
      try {
        await navigator.clipboard.writeText(pre.innerText.trim());
        btn.innerHTML = `<svg class="icon icon-check-draw" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> Đã chép`;
        showToast('Đã sao chép đoạn mã vào bộ nhớ tạm');
        setTimeout(() => { btn.innerHTML = oldHTML; btn.style.minWidth = ''; }, 1800);
      } catch (_) {
        btn.textContent = 'Không thể sao chép';
        setTimeout(() => { btn.innerHTML = oldHTML; btn.style.minWidth = ''; }, 1800);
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

  // 11. Vasari / Museum Tour — Interactive 3D Dossier Stage & 12-Week Timeline Scrubber
  const stageWrap = document.querySelector('[data-museum-stage]');
  if (stageWrap) {
    const exhibits = [
      {
        code: '§ 01',
        module: 'Mục 1.4 · Tuần 1–2 (05/10–18/10)',
        title: 'Thao tác Windows & Kiến trúc thư mục PARA',
        desc: '12 bước thực hành quản trị tệp tin thực tế trên ổ đĩa D: (ThucHanh_NguyenHuyDung) kết hợp hệ 6 phân hệ PARA, chuẩn đặt tên ISO 8601 và sao lưu 3-2-1.',
        points: [
          'Đính kèm ảnh chụp thật Bước 7 & Bước 12 từ bài đã chấm trên LMS',
          'Cấu trúc 6 phân hệ PARA (00_Inbox đến 99_Archive) với 20 tệp mẫu',
          'Phân biệt xóa tạm Recycle Bin với xóa vĩnh viễn Shift + Delete'
        ],
        href: 'bai-1.html',
        pdf: null
      },
      {
        code: '§ 02',
        module: 'Mục 2.4 · Tuần 3 (19/10–25/10)',
        title: '14 nguồn Bình đẳng giới trong lao động ở Việt Nam',
        desc: 'Phối hợp 6 toán tử tìm kiếm nâng cao thu thập 14 nguồn thật (7 bài báo khoa học, 3 báo cáo ILO, 2 sách chuyên khảo, 2 văn bản luật) chấm thang T/X/P/C/U.',
        points: [
          '2 nguồn Nhóm A (BLLĐ 2019: 23/25đ; Luật BĐG 2006: 22/25đ)',
          '8 nguồn Nhóm B (ILO 2025, Palgrave 2022, VNUHCM JEBL có DOI)',
          'Danh mục tài liệu tham khảo định dạng chuẩn Harvard'
        ],
        href: 'bai-2.html',
        pdf: null
      },
      {
        code: '§ 03',
        module: 'Mục 3.4 · Tuần 4–5 (26/10–08/11)',
        title: 'Viết Prompt hiệu quả cho 3 tác vụ học tập (9 thử nghiệm)',
        desc: 'Thiết kế 3 cấp độ Prompt (Cơ bản → Cải tiến → Nâng cao) cho tóm tắt bài báo, phân tích tình huống hợp đồng IRAC và tạo đề ôn tập thang Bloom.',
        points: [
          'Chất lượng đầu ra tăng từ 4.0–4.5/10 lên 9.5–9.7/10 ở bản Nâng cao',
          'Áp dụng Role Prompting, Chain-of-Thought, Few-shot và chống ảo giác',
          'Giải thích cơ chế Next-Token Prediction và Self-Attention của LLM'
        ],
        href: 'bai-3.html',
        pdf: 'weekly_assignments/Bai3_Muc3.4_VietPromptHieuQua_NguyenHuyDung_25063069.pdf'
      },
      {
        code: '§ 04',
        module: 'Mục 4.4 · Tuần 6 (09/11–15/11)',
        title: 'Hợp tác trực tuyến trong dự án nhóm 5 thành viên',
        desc: 'Nhật ký 1 tuần làm việc dưới tài khoản Huy Dũng Nguyễn vận hành đồng bộ 4 nhóm công cụ: Trello Kanban, Google Docs, Google Drive và Google Meet/Discord.',
        points: [
          'Quản lý 3 thẻ nhiệm vụ Phần 2 trên Trello với checklist & deadline',
          'Đóng góp ~1.250 từ qua 9 lượt Version History & Suggesting Mode',
          'Họp chốt 5/5 thành viên trên Google Meet lúc 22:12 ngày 12/11/2026'
        ],
        href: 'bai-4.html',
        pdf: null
      },
      {
        code: '§ 05',
        module: 'Mục 5.4 · Tuần 7–8 (16/11–29/11)',
        title: 'Sáng tạo Cẩm nang Bình đẳng giới với 3 công cụ AI',
        desc: 'Chuyển hóa 14 nguồn pháp lý Bài 2 thành chiến dịch truyền thông BLLĐ 2019 phối hợp ChatGPT/Gemini, DALL-E 3 và Canva AI qua 3 phiên bản v1 → v2 → FINAL.',
        points: [
          'Sản phẩm Poster 2K, bài viết truyền thông & bảng tiến trình 3 phiên bản',
          'Đóng góp kiểm chứng điều luật & biên tập cá nhân chiếm trên 55%',
          'So sánh ưu – nhược điểm thực tế của 3 công cụ AI tạo sinh'
        ],
        href: 'bai-5.html',
        pdf: 'weekly_assignments/Bai5_Muc5.4_SangTaoNoiDungVoiAI_NguyenHuyDung_25063069.pdf'
      },
      {
        code: '§ 06',
        module: 'Mục 6.4 · Tuần 9–10 (30/11–13/12)',
        title: 'Sử dụng AI có trách nhiệm & Bộ 7 nguyên tắc cá nhân',
        desc: 'Nghiên cứu Thông tư 49/2026/TT-BGDĐT, đối chiếu Quy định ĐH Y Hà Nội (2026), kiểm chứng gốc 4 nghiên cứu thực nghiệm và trưng bày Infographic Đèn giao thông.',
        points: [
          'Đối chiếu gốc 4 nghiên cứu 2025–2026 (Bastani, Kestin, Fan, Shen)',
          'Quy tắc 20 phút tự nghĩ trước khi mở AI & Phép thử tự giải thích',
          'Trưng bày Infographic Đèn giao thông (Xanh–Vàng–Đỏ) gốc từ LMS'
        ],
        href: 'bai-6.html',
        pdf: null
      }
    ];

    const cards = Array.from(stageWrap.querySelectorAll('.dossier-3d'));
    const ticks = Array.from(stageWrap.querySelectorAll('.timeline-tick'));
    const counterEl = stageWrap.querySelector('.stage-counter');
    const prevBtn = stageWrap.querySelector('[data-stage-prev]');
    const nextBtn = stageWrap.querySelector('[data-stage-next]');
    const deck = stageWrap.querySelector('.stage-deck');

    const inspSig = stageWrap.querySelector('[data-insp-sig]');
    const inspMod = stageWrap.querySelector('[data-insp-mod]');
    const inspTitle = stageWrap.querySelector('[data-insp-title]');
    const inspDesc = stageWrap.querySelector('[data-insp-desc]');
    const inspPoints = stageWrap.querySelector('[data-insp-points]');
    const inspLink = stageWrap.querySelector('[data-insp-link]');
    const inspPdf = stageWrap.querySelector('[data-insp-pdf]');

    let active = 0;

    const render = () => {
      const n = exhibits.length;
      cards.forEach((card, idx) => {
        let diff = idx - active;
        if (diff > n / 2) diff -= n;
        if (diff < -n / 2) diff += n;

        const abs = Math.abs(diff);
        const isCurrent = diff === 0;
        card.classList.toggle('is-active', isCurrent);
        card.setAttribute('aria-pressed', String(isCurrent));

        if (prefersReduced) {
          card.style.opacity = isCurrent ? '1' : '0';
          card.style.pointerEvents = isCurrent ? 'auto' : 'none';
          card.style.transform = 'none';
          card.style.zIndex = isCurrent ? '5' : '1';
        } else if (abs > 2) {
          card.style.opacity = '0';
          card.style.pointerEvents = 'none';
          card.style.transform = `translateX(${diff > 0 ? 320 : -320}px) translateZ(-260px) scale(0.76)`;
          card.style.zIndex = '1';
        } else {
          const tx = diff * 145;
          const tz = -abs * 115;
          const ry = diff * -18;
          const sc = 1 - abs * 0.1;
          card.style.opacity = abs === 0 ? '1' : abs === 1 ? '0.82' : '0.42';
          card.style.pointerEvents = 'auto';
          card.style.transform = `translateX(${tx}px) translateZ(${tz}px) rotateY(${ry}deg) scale(${sc})`;
          card.style.zIndex = String(10 - abs * 2);
        }
      });

      ticks.forEach((t, idx) => {
        const on = idx === active;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });

      const item = exhibits[active];
      if (counterEl) counterEl.textContent = `0${active + 1} / 0${n}`;
      if (inspSig) inspSig.textContent = item.code;
      if (inspMod) inspMod.textContent = item.module;
      if (inspTitle) inspTitle.textContent = item.title;
      if (inspDesc) inspDesc.textContent = item.desc;
      if (inspPoints) {
        inspPoints.innerHTML = item.points
          .map((p, i) => `<li><span class="pt-dot">0${i + 1}</span><span>${p}</span></li>`)
          .join('');
      }
      if (inspLink) {
        inspLink.href = item.href;
        inspLink.textContent = `Đọc toàn văn ${item.code} →`;
      }
      if (inspPdf) {
        if (item.pdf) {
          inspPdf.href = item.pdf;
          inspPdf.style.display = 'inline-flex';
        } else {
          inspPdf.style.display = 'none';
        }
      }
    };

    const inspectorEl = stageWrap.querySelector('.exhibit-inspector');
    let swapTimer = null;
    const go = (nextIdx) => {
      const n = exhibits.length;
      const next = ((nextIdx % n) + n) % n;
      if (next === active) return;
      active = next;
      if (inspectorEl && !prefersReduced) {
        inspectorEl.classList.add('is-swapping');
        clearTimeout(swapTimer);
        swapTimer = setTimeout(() => {
          render();
          inspectorEl.classList.remove('is-swapping');
        }, 95);
      } else {
        render();
      }
    };

    cards.forEach((card, idx) => {
      card.addEventListener('click', () => {
        if (idx !== active) go(idx);
      });
    });
    ticks.forEach((t, idx) => {
      t.addEventListener('click', () => go(idx));
    });
    if (prevBtn) prevBtn.addEventListener('click', () => go(active - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => go(active + 1));

    // Keyboard navigation when stage has focus
    stageWrap.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
    });

    // Touch / pointer swipe on the 3D deck
    if (deck) {
      let startX = null;
      deck.addEventListener('pointerdown', (e) => { startX = e.clientX; });
      deck.addEventListener('pointerup', (e) => {
        if (startX === null) return;
        const dx = e.clientX - startX;
        startX = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? active + 1 : active - 1);
      });
    }

    render();
  }

  // 12. Category Filter Toolbar on projects.html (with staggered 60fps card reveal)
  const filterBtns = document.querySelectorAll('[data-filter]');
  const filterCards = document.querySelectorAll('[data-category]');
  const filterCount = document.querySelector('[data-filter-count]');
  if (filterBtns.length > 0 && filterCards.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-filter');
        filterBtns.forEach((b) => {
          const isAct = b === btn;
          b.classList.toggle('is-active', isAct);
          b.setAttribute('aria-pressed', String(isAct));
        });
        let shown = 0;
        filterCards.forEach((card) => {
          const match = cat === 'all' || card.getAttribute('data-category') === cat;
          card.classList.toggle('is-hidden', !match);
          if (match) {
            if (!prefersReduced) {
              card.classList.remove('card-enter');
              card.style.animationDelay = `${Math.min(shown, 5) * 28}ms`;
              void card.offsetWidth;
              card.classList.add('card-enter');
            }
            shown += 1;
          }
        });
        if (filterCount) filterCount.textContent = `Hiển thị ${shown} / ${filterCards.length} hồ sơ`;
      });
    });
  }

  // 13. Heron CTA 1-Click Copy LMS Portfolio URL (layout-locked + checkmark morph + toast)
  document.querySelectorAll('[data-copy-url]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const url = btn.getAttribute('data-copy-url') || window.location.href;
      const lockedW = Math.ceil(btn.getBoundingClientRect().width);
      btn.style.minWidth = `${lockedW}px`;
      const oldHTML = btn.innerHTML;
      try {
        await navigator.clipboard.writeText(url);
        btn.innerHTML = `<svg class="icon icon-check-draw" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><span>Đã sao chép</span>`;
        btn.setAttribute('aria-live', 'polite');
        showToast('Đã sao chép link nộp VNU LMS');
        setTimeout(() => { btn.innerHTML = oldHTML; btn.style.minWidth = ''; }, 2200);
      } catch (_) {
        const label = btn.querySelector('[data-copy-label]') || btn;
        label.textContent = 'Không thể sao chép';
        setTimeout(() => { btn.innerHTML = oldHTML; btn.style.minWidth = ''; }, 2200);
      }
    });
  });

  // 13b. Footer back-to-top (moves focus to brand link for keyboard users)
  document.querySelectorAll('[data-back-to-top]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      const brand = document.querySelector('.brand');
      if (brand) brand.focus({ preventScroll: true });
    });
  });

  // 14. Fontshare-Inspired Interactive Colophon & Type Specimen Strip (reflection.html)
  const colophon = document.querySelector('[data-colophon]');
  if (colophon) {
    const slider = colophon.querySelector('[data-specimen-slider]');
    const readout = colophon.querySelector('[data-specimen-readout]');
    const inputs = Array.from(colophon.querySelectorAll('.specimen-input'));
    const presetBtns = Array.from(colophon.querySelectorAll('[data-specimen-preset]'));
    const resetBtn = colophon.querySelector('[data-specimen-reset]');

    const presets = {
      law: 'Hồ sơ năng lực số Luật Kinh doanh — Nguyễn Huy Dũng (ĐHQGHN)',
      tt49: 'Sử dụng AI minh bạch, trung thực học thuật theo Thông tư 49/2026/TT-BGDĐT.',
      diacritics: 'Ă Â Đ Ê Ô Ơ Ư · ồ ố ổ ỗ ộ · ề ế ể ễ ệ · ừ ứ ử ữ ự · 0123456789'
    };

    const setSize = (px) => {
      colophon.style.setProperty('--specimen-size', `${px}px`);
      if (readout) readout.textContent = `${px}px`;
      if (slider) slider.value = String(px);
    };

    const applyPreset = (key) => {
      const txt = presets[key] || presets.law;
      inputs.forEach((inp) => { inp.value = txt; });
      presetBtns.forEach((b) => {
        const on = b.getAttribute('data-specimen-preset') === key;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
    };

    if (slider) {
      slider.addEventListener('input', () => setSize(slider.value));
    }
    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => applyPreset(btn.getAttribute('data-specimen-preset')));
    });
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        setSize(28);
        applyPreset('law');
      });
    }
    inputs.forEach((inp) => {
      inp.addEventListener('input', () => {
        presetBtns.forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
      });
    });
  }

  // 15. Shared-Element Sliding Spring Pill (Filter Bar, Colophon Presets & Museum Dock)
  const attachSlidePill = (containerSelector, itemSelector) => {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    const items = Array.from(container.querySelectorAll(itemSelector));
    if (items.length === 0) return;

    container.classList.add('has-slide-pill');
    const pill = document.createElement('span');
    pill.className = 'slide-pill';
    pill.setAttribute('aria-hidden', 'true');
    container.insertBefore(pill, container.firstChild);

    const sync = (target) => {
      const activeEl = target || container.querySelector(`${itemSelector}.is-active`);
      if (!activeEl) {
        pill.style.opacity = '0';
        return;
      }
      pill.style.width = `${activeEl.offsetWidth}px`;
      pill.style.height = `${activeEl.offsetHeight}px`;
      pill.style.transform = `translate3d(${activeEl.offsetLeft}px, ${activeEl.offsetTop}px, 0)`;
      pill.style.opacity = '1';
    };

    items.forEach((item) => {
      item.addEventListener('click', () => window.requestAnimationFrame(() => sync(item)));
    });
    window.addEventListener('resize', () => sync(), { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => sync());
    }
    window.requestAnimationFrame(() => sync());
  };

  attachSlidePill('.filter-group', '.filter-btn');
  attachSlidePill('.specimen-presets', '.preset-pill');

  // Smooth Hover Glide Pill inside .museum-dock
  const dockEl = document.querySelector('.museum-dock');
  if (dockEl && !prefersReduced) {
    dockEl.classList.add('has-dock-glide');
    const hoverPill = document.createElement('span');
    hoverPill.className = 'dock-hover-pill';
    hoverPill.setAttribute('aria-hidden', 'true');
    dockEl.insertBefore(hoverPill, dockEl.firstChild);

    const dockLinks = dockEl.querySelectorAll('a:not([aria-current="page"])');
    dockLinks.forEach((link) => {
      link.addEventListener('pointerenter', () => {
        hoverPill.style.width = `${link.offsetWidth}px`;
        hoverPill.style.height = `${link.offsetHeight}px`;
        hoverPill.style.transform = `translate3d(${link.offsetLeft}px, 0, 0)`;
        hoverPill.style.opacity = '1';
      });
    });
    dockEl.addEventListener('pointerleave', () => {
      hoverPill.style.opacity = '0';
    });
  }

  // 16. Contextual Floating Reading Progress % HUD (integrated in .museum-dock on bai-1..6, floating pill elsewhere)
  const ringCircumference = 2 * Math.PI * 8; // r=8 -> ~50.265
  const createRingMarkup = () => `
    <svg class="hud-ring" viewBox="0 0 20 20" aria-hidden="true">
      <circle class="hud-ring-track" cx="10" cy="10" r="8"/>
      <circle class="hud-ring-fill" cx="10" cy="10" r="8" stroke-dasharray="${ringCircumference.toFixed(2)}" stroke-dashoffset="${ringCircumference.toFixed(2)}"/>
    </svg>
    <span class="hud-pct">0%</span>
  `;

  let hudFill = null;
  let hudPct = null;
  let floatingHud = null;

  if (dockEl) {
    const sep = document.createElement('span');
    sep.className = 'dock-sep';
    sep.setAttribute('aria-hidden', 'true');
    const dockProg = document.createElement('button');
    dockProg.type = 'button';
    dockProg.className = 'dock-progress';
    dockProg.setAttribute('aria-label', 'Tiến độ đọc — Nhấn để cuộn về đầu trang');
    dockProg.title = 'Tiến độ đọc — Nhấn để lên đầu trang';
    dockProg.innerHTML = createRingMarkup();
    dockEl.appendChild(sep);
    dockEl.appendChild(dockProg);
    hudFill = dockProg.querySelector('.hud-ring-fill');
    hudPct = dockProg.querySelector('.hud-pct');
    dockProg.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  } else {
    floatingHud = document.createElement('button');
    floatingHud.type = 'button';
    floatingHud.className = 'reading-hud';
    floatingHud.setAttribute('aria-label', 'Tiến độ đọc — Nhấn để cuộn về đầu trang');
    floatingHud.title = 'Nhấn để lên đầu trang';
    floatingHud.innerHTML = createRingMarkup();
    document.body.appendChild(floatingHud);
    hudFill = floatingHud.querySelector('.hud-ring-fill');
    hudPct = floatingHud.querySelector('.hud-pct');
    floatingHud.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  }

  if (hudFill && hudPct) {
    const updateHud = () => {
      const h = document.documentElement;
      const scrolled = h.scrollTop || document.body.scrollTop;
      const max = (h.scrollHeight || document.body.scrollHeight) - h.clientHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, scrolled / max)) : 0;
      const pct = Math.round(ratio * 100);
      hudFill.style.strokeDashoffset = (ringCircumference * (1 - ratio)).toFixed(2);
      hudPct.textContent = `${pct}%`;
      if (floatingHud) {
        floatingHud.classList.toggle('is-visible', scrolled > 140);
      }
    };
    window.addEventListener('scroll', updateHud, { passive: true });
    window.addEventListener('resize', updateHud, { passive: true });
    updateHud();
  }

  // 17. Subtle 60fps 3D Pointer Tilt on .project-card & .folio-card (desktop fine-pointer only)
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer && !prefersReduced) {
    const tiltTargets = document.querySelectorAll('.project-card, .folio-card');
    tiltTargets.forEach((card) => {
      let rafId = null;
      let targetRx = 0;
      let targetRy = 0;
      let curRx = 0;
      let curRy = 0;
      let activeTilt = false;

      const animateTilt = () => {
        curRx += (targetRx - curRx) * 0.18;
        curRy += (targetRy - curRy) * 0.18;
        card.style.transform = `perspective(920px) rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;
        if (activeTilt || Math.abs(targetRx - curRx) > 0.04 || Math.abs(targetRy - curRy) > 0.04) {
          rafId = window.requestAnimationFrame(animateTilt);
        } else {
          rafId = null;
          card.style.transform = '';
          card.classList.remove('is-tilting');
        }
      };

      card.addEventListener('pointerenter', () => {
        activeTilt = true;
        card.classList.add('is-tilting');
      }, { passive: true });

      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        targetRy = nx * 6.5;
        targetRx = -ny * 6.5;
        if (!rafId) rafId = window.requestAnimationFrame(animateTilt);
      }, { passive: true });

      card.addEventListener('pointerleave', () => {
        activeTilt = false;
        targetRx = 0;
        targetRy = 0;
        if (!rafId) rafId = window.requestAnimationFrame(animateTilt);
      }, { passive: true });
    });
  }
})();
