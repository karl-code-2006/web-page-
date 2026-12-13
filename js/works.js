/* ============================================================
   剪纸艺坊 · 作品展示页脚本
   - 作品列表由 JS 读取数据数组后动态创建 DOM 渲染
   - 题材 / 风格下拉 + 关键词搜索，三者组合过滤
   - 筛选结果通过 DOM 操作重新渲染
   - 点击作品可打开大图预览（原生 JS 灯箱）
   ============================================================ */

(function () {
  'use strict';

  const grid = document.getElementById('worksGrid');
  const empty = document.getElementById('worksEmpty');
  const countEl = document.getElementById('worksCount');
  const themeSel = document.getElementById('themeFilter');
  const styleSel = document.getElementById('styleFilter');
  const keywordEl = document.getElementById('keyword');
  const resetBtn = document.getElementById('resetFilter');
  const resetAllBtn = document.getElementById('resetData');

  // 灯箱
  const lb = document.getElementById('lightbox');
  const lbPanel = lb ? lb.querySelector('.lightbox-panel') : null;
  let lastFocused = null;

  // ---------- 下拉选项动态填充 ----------
  function fillSelect(sel, items, allLabel) {
    sel.innerHTML = '';
    const all = document.createElement('option');
    all.value = '';
    all.textContent = allLabel;
    sel.appendChild(all);
    items.forEach(function (t) {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t;
      sel.appendChild(opt);
    });
  }
  fillSelect(themeSel, THEMES, '全部题材');
  fillSelect(styleSel, STYLES, '全部风格');

  // ---------- 大图预览 ----------
  function openLightbox(w) {
    if (!lb) return;
    lastFocused = document.activeElement;

    lb.querySelector('.lb-cover').src = w.cover;
    lb.querySelector('.lb-cover').alt = w.title;
    lb.querySelector('.lb-title').textContent = w.title;
    lb.querySelector('.lb-author').textContent =
      '作者：' + w.author + (w.year ? ' · ' + w.year + '年' : '');
    lb.querySelector('.lb-tags').innerHTML = '';

    [w.style, w.theme].forEach(function (t, i) {
      const span = document.createElement('span');
      span.className = 'work-tag' + (i === 1 ? ' theme' : '');
      span.textContent = t;
      lb.querySelector('.lb-tags').appendChild(span);
    });
    lb.querySelector('.lb-desc').textContent = w.description;

    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const closeBtn = lb.querySelector('.lightbox-close');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!lb || !lb.classList.contains('open')) return;
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused && lastFocused.focus) lastFocused.focus({ preventScroll: true });
  }

  if (lb) {
    lb.addEventListener('click', function (e) {
      // 点击遮罩或关闭按钮才关闭，点击内容本身不关闭
      if (e.target === lb || e.target.closest('.lightbox-close')) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLightbox();
    });
    // 焦点在灯箱内循环（简单的焦点收拢）
    if (lbPanel) {
      lbPanel.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        const focusables = lbPanel.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault(); first.focus();
        }
      });
    }
  }

  // ---------- 构建单张作品卡片 ----------
  function createWorkCard(w) {
    const card = document.createElement('article');
    card.className = 'work-card';
    card.dataset.id = String(w.id);

    // 封面（可点击看大图）
    const cover = document.createElement('button');
    cover.className = 'work-card-cover';
    cover.type = 'button';
    cover.setAttribute('aria-label', '查看《' + w.title + '》大图');
    const img = document.createElement('img');
    img.src = w.cover;
    img.alt = w.title;
    img.loading = 'lazy';
    cover.appendChild(img);
    cover.addEventListener('click', function () { openLightbox(w); });

    const body = document.createElement('div');
    body.className = 'work-card-body';

    const tags = document.createElement('div');
    tags.className = 'work-tags';
    const tagStyle = document.createElement('span');
    tagStyle.className = 'work-tag';
    tagStyle.textContent = w.style;
    const tagTheme = document.createElement('span');
    tagTheme.className = 'work-tag theme';
    tagTheme.textContent = w.theme;
    tags.appendChild(tagStyle);
    tags.appendChild(tagTheme);
    if (w.owner) {
      const tagMine = document.createElement('span');
      tagMine.className = 'work-tag mine';
      tagMine.textContent = '我的发布';
      tags.appendChild(tagMine);
    }

    const h3 = document.createElement('h3');
    h3.textContent = w.title;

    const author = document.createElement('p');
    author.className = 'work-author';
    author.textContent = '作者：' + w.author + ' · ' + (w.year || '') + '年';

    const desc = document.createElement('p');
    desc.className = 'work-desc';
    desc.textContent = w.description;

    // 卡片底部操作区
    const foot = document.createElement('div');
    foot.className = 'work-foot';

    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'work-more';
    more.textContent = '查看详情 →';
    more.setAttribute('aria-label', '查看《' + w.title + '》详情');
    more.addEventListener('click', function () { openLightbox(w); });
    foot.appendChild(more);

    // 用户自己发布的作品提供删除入口（作品管理）
    if (w.owner) {
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'work-delete';
      del.textContent = '删除';
      del.setAttribute('aria-label', '删除作品：' + w.title);
      del.addEventListener('click', function () {
        if (!window.confirm('确定要删除《' + w.title + '》吗？删除后不可恢复。')) return;
        if (deleteWork(w.id)) {
          applyFilter();          // 保留当前筛选条件重新渲染
        } else {
          window.alert('删除失败：本地存储写入异常，请稍后重试。');
        }
      });
      foot.appendChild(del);
    }

    body.appendChild(tags);
    body.appendChild(h3);
    body.appendChild(author);
    body.appendChild(desc);
    body.appendChild(foot);

    card.appendChild(cover);
    card.appendChild(body);
    return card;
  }

  // ---------- 渲染 ----------
  function render(list) {
    grid.innerHTML = '';
    if (!list.length) {
      empty.classList.remove('hidden');
      grid.classList.add('hidden');
      countEl.textContent = '0';
      return;
    }
    empty.classList.add('hidden');
    grid.classList.remove('hidden');
    countEl.textContent = String(list.length);

    const frag = document.createDocumentFragment();
    list.forEach(function (w) {
      frag.appendChild(createWorkCard(w));
    });
    grid.appendChild(frag);
  }

  // ---------- 组合筛选：题材 + 风格 + 关键词 ----------
  function applyFilter() {
    const t = themeSel.value;
    const s = styleSel.value;
    const kw = (keywordEl && keywordEl.value ? keywordEl.value : '').trim().toLowerCase();

    const list = getWorks().filter(function (w) {
      if (t && w.theme !== t) return false;
      if (s && w.style !== s) return false;
      if (kw) {
        const hay = (w.title + ' ' + w.author + ' ' + w.description + ' ' +
                     w.theme + ' ' + w.style).toLowerCase();
        if (hay.indexOf(kw) === -1) return false;
      }
      return true;
    });
    render(list);
  }

  themeSel.addEventListener('change', applyFilter);
  styleSel.addEventListener('change', applyFilter);
  if (keywordEl) {
    keywordEl.addEventListener('input', applyFilter);
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      themeSel.value = '';
      styleSel.value = '';
      if (keywordEl) keywordEl.value = '';
      applyFilter();
    });
  }

  // 恢复默认数据：清空用户发布的作品，回到内置作品
  if (resetAllBtn) {
    resetAllBtn.addEventListener('click', function () {
      if (!window.confirm('确定要恢复默认作品数据吗？你发布的作品将被清空。')) return;
      if (resetWorks()) {
        themeSel.value = '';
        styleSel.value = '';
        if (keywordEl) keywordEl.value = '';
        applyFilter();
      } else {
        window.alert('重置失败：本地存储写入异常，请稍后重试。');
      }
    });
  }

  // 初始渲染
  render(getWorks());
})();
