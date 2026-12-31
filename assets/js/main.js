/* Digital Portfolio — Modern Editorial LegalTech Interactions */
(function () {
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Reading progress bar
  const progressBar = document.querySelector('.read-progress');
  if (progressBar) {
    const updateProgress = () => {
      const el = document.documentElement;
      const scrolled = el.scrollTop || document.body.scrollTop;
      const max = (el.scrollHeight || document.body.scrollHeight) - el.clientHeight;
      const pct = max > 0 ? Math.min(100, (scrolled / max) * 100) : 0;
      progressBar.style.width = `${pct.toFixed(1)}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // 2. Mobile navigation menu
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    const closeMenu = () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    };
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    document.addEventListener('click', (e) => {
      if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  // 3. Toast notification helper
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
    toastEl.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><span>${msg}</span>`;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2300);
  };

  // 4. Shared Accessible Lightbox
  let lightbox = null;
  let lbImg = null;
  let lbCap = null;
  let lbClose = null;
  let lastFocus = null;

  const ensureLightbox = () => {
    if (lightbox) return;
    lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Xem phóng to hình ảnh');
    lightbox.innerHTML = `
      <button class="lightbox-close" type="button" aria-label="Đóng khung xem ảnh">&times;</button>
      <div class="lightbox-inner">
        <img src="" alt="">
        <div class="lightbox-cap"></div>
      </div>
    `;
    document.body.appendChild(lightbox);
    lbImg = lightbox.querySelector('img');
    lbCap = lightbox.querySelector('.lightbox-cap');
    lbClose = lightbox.querySelector('.lightbox-close');

    const closeLb = () => {
      lightbox.classList.remove('open');
      if (lastFocus) lastFocus.focus();
    };
    lbClose.addEventListener('click', closeLb);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLb();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLb();
    });
  };

  const openLightbox = (src, alt, captionText, triggerEl) => {
    ensureLightbox();
    lastFocus = triggerEl || document.activeElement;
    lbImg.src = src;
    lbImg.alt = alt || '';
    lbCap.textContent = captionText || alt || '';
    lightbox.classList.add('open');
    lbClose.focus();
  };

  // Attach single clean Lightbox trigger to every .evidence-figure
  document.querySelectorAll('.evidence-figure').forEach((fig) => {
    const img = fig.querySelector('img');
    if (!img) return;

    if (!img.parentElement.classList.contains('figure-stage')) {
      const stage = document.createElement('div');
      stage.className = 'figure-stage';
      img.parentNode.insertBefore(stage, img);
      stage.appendChild(img);
    }

    const capEl = fig.querySelector('.evidence-caption');
    const capTextEl = capEl ? capEl.querySelector('span') : null;
    const getCaption = () => (capTextEl ? capTextEl.textContent.trim() : img.alt);

    const launch = (trigger) => openLightbox(img.src, img.alt, getCaption(), trigger);

    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', `Phóng to: ${img.alt}`);
    img.addEventListener('click', () => launch(img));
    img.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        launch(img);
      }
    });

    if (capEl && !capEl.querySelector('.figure-zoom-btn')) {
      const oldHint = capEl.querySelector('.zoom-hint');
      if (oldHint) oldHint.remove();
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'figure-zoom-btn';
      btn.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg><span>Phóng to</span>`;
      btn.addEventListener('click', () => launch(btn));
      capEl.appendChild(btn);
    }
  });

  // 5. Interactive 6-Dossier Editorial Showcase (Homepage § 02)
  const showcase = document.querySelector('[data-showcase]');
  if (showcase) {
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
        img: 'assets/images/bai1-folders.png',
        alt: 'Hồ sơ Bài 1: Cấu trúc thư mục PARA và quy tắc đặt tên ISO 8601',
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
        img: 'assets/images/bai2-search.png',
        alt: 'Hồ sơ Bài 2: 6 toán tử nâng cao và xếp hạng 14 nguồn Bình đẳng giới trong lao động',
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
        img: 'assets/images/bai3-prompt.png',
        alt: 'Hồ sơ Bài 3: Ma trận 9 phiên bản Prompt Engineering cho 3 tác vụ học tập',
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
        img: 'assets/images/bai4-kanban.png',
        alt: 'Hồ sơ Bài 4: Không gian cộng tác nhóm 5 thành viên trên Trello, Docs, Drive và Meet',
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
        img: 'assets/images/bai5-poster.png',
        alt: 'Hồ sơ Bài 5: Poster Cẩm nang Bình đẳng giới và Môi trường làm việc an toàn BLLĐ 2019',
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
        img: 'assets/images/bai6-real-infographic.png',
        alt: 'Hồ sơ Bài 6: Infographic Đèn giao thông và Bộ 7 nguyên tắc sử dụng AI có trách nhiệm',
        href: 'bai-6.html',
        pdf: null
      }
    ];

    const tabs = Array.from(showcase.querySelectorAll('.timeline-tab'));
    const frame = showcase.querySelector('.showcase-frame');
    const previewImg = showcase.querySelector('[data-showcase-img]');
    const zoomBtn = showcase.querySelector('[data-showcase-zoom]');
    const counter = showcase.querySelector('.showcase-counter');
    const prevBtn = showcase.querySelector('[data-stage-prev]');
    const nextBtn = showcase.querySelector('[data-stage-next]');
    const inspSig = showcase.querySelector('[data-insp-sig]');
    const inspMod = showcase.querySelector('[data-insp-mod]');
    const inspTitle = showcase.querySelector('[data-insp-title]');
    const inspDesc = showcase.querySelector('[data-insp-desc]');
    const inspPoints = showcase.querySelector('[data-insp-points]');
    const inspLink = showcase.querySelector('[data-insp-link]');
    const inspPdf = showcase.querySelector('[data-insp-pdf]');

    let activeIdx = 0;

    const render = (idx) => {
      activeIdx = (idx + exhibits.length) % exhibits.length;
      const item = exhibits[activeIdx];

      tabs.forEach((t, i) => {
        const on = i === activeIdx;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });

      if (counter) counter.textContent = `0${activeIdx + 1} / 0${exhibits.length}`;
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
      if (previewImg) {
        if (frame && !prefersReduced) {
          frame.classList.add('is-switching');
          setTimeout(() => {
            previewImg.src = item.img;
            previewImg.alt = item.alt;
            frame.classList.remove('is-switching');
          }, 90);
        } else {
          previewImg.src = item.img;
          previewImg.alt = item.alt;
        }
      }
    };

    tabs.forEach((tab, idx) => tab.addEventListener('click', () => render(idx)));
    if (prevBtn) prevBtn.addEventListener('click', () => render(activeIdx - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => render(activeIdx + 1));

    showcase.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        render(activeIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        render(activeIdx - 1);
      }
    });

    const openPreviewLightbox = (trigger) => {
      const item = exhibits[activeIdx];
      openLightbox(item.img, item.alt, `${item.code} — ${item.title}`, trigger);
    };

    if (previewImg) previewImg.addEventListener('click', () => openPreviewLightbox(previewImg));
    if (zoomBtn) {
      zoomBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openPreviewLightbox(zoomBtn);
      });
    }
  }

  // 6. Projects page category filter
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
  const projectCards = Array.from(document.querySelectorAll('.project-card[data-category]'));
  const filterCount = document.querySelector('[data-filter-count]');
  if (filterBtns.length > 0 && projectCards.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-filter');
        filterBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        let shown = 0;
        projectCards.forEach((card) => {
          const match = cat === 'all' || card.getAttribute('data-category') === cat;
          card.classList.toggle('is-hidden', !match);
          if (match) {
            card.classList.add('is-in');
            shown += 1;
          }
        });
        if (filterCount) filterCount.textContent = `Hiển thị ${shown} / ${projectCards.length} hồ sơ`;
      });
    });
  }

  // 7. Copy buttons (code blocks & LMS URL)
  const copyText = async (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  };

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const box = btn.closest('.code-box');
      const pre = box ? box.querySelector('pre') : null;
      if (!pre) return;
      const oldHTML = btn.innerHTML;
      try {
        await copyText(pre.innerText.trim());
        btn.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> Đã sao chép`;
        showToast('Đã sao chép nội dung vào bộ nhớ tạm');
      } catch (_) {
        btn.textContent = 'Không thể sao chép';
      }
      setTimeout(() => { btn.innerHTML = oldHTML; }, 1800);
    });
  });

  document.querySelectorAll('[data-copy-url]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const url = btn.getAttribute('data-copy-url');
      const label = btn.querySelector('[data-copy-label]');
      const oldText = label ? label.textContent : btn.textContent;
      try {
        await copyText(url);
        if (label) label.textContent = 'Đã sao chép link LMS';
        showToast('Đã sao chép link Portfolio để nộp VNU LMS');
      } catch (_) {
        if (label) label.textContent = 'Không thể sao chép';
      }
      setTimeout(() => {
        if (label) label.textContent = oldText;
      }, 2000);
    });
  });

  // 8. Deterministic TOC Scrollspy on detail pages
  const tocLinks = Array.from(document.querySelectorAll('.toc-list a[href^="#"]'));
  if (tocLinks.length > 0) {
    const targets = tocLinks
      .map((a) => ({ link: a, section: document.querySelector(a.getAttribute('href')) }))
      .filter((item) => item.section);

    const updateToc = () => {
      if (targets.length === 0) return;
      const offset = 130;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      let current = targets[0];
      if (atBottom) {
        current = targets[targets.length - 1];
      } else {
        for (const item of targets) {
          if (item.section.getBoundingClientRect().top <= offset) {
            current = item;
          }
        }
      }
      targets.forEach((item) => item.link.classList.toggle('is-current', item === current));
    };

    window.addEventListener('scroll', updateToc, { passive: true });
    updateToc();
  }

  // 9. Back to top button
  document.querySelectorAll('[data-back-to-top]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  });

  // 10. Subtle scroll reveal
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length > 0) {
    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-in'));
    } else {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -6% 0px', threshold: 0.04 }
      );
      revealEls.forEach((el) => obs.observe(el));
    }
  }
})();
