/* ============================================================
   剪纸艺坊 · 全站公共脚本
   - 移动端汉堡菜单开合
   - 返回顶部按钮显隐（滚动超过一定距离时显示）
   - 当前页导航高亮
   - 滚动进入动画（IntersectionObserver，原生）
   ============================================================ */

(function () {
  'use strict';

  // ---------- 移动端导航折叠 ----------
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');

  function closeNav() {
    if (!navToggle || !mainNav) return;
    mainNav.classList.remove('open');
    navToggle.textContent = '☰';
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      const open = mainNav.classList.toggle('open');
      navToggle.textContent = open ? '✕' : '☰';
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    // 点击导航项后自动收起（移动端）
    mainNav.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', closeNav);
    });
    // 窗口放大回桌面端时复位菜单状态
    window.addEventListener('resize', function () {
      if (window.innerWidth > 767) closeNav();
    });
  }

  // ---------- 返回顶部按钮 ----------
  const backTop = document.getElementById('backTop');
  if (backTop) {
    let ticking = false;

    function toggleBackTop() {
      // 滚动超过 300px 时显示
      backTop.classList.toggle('visible', window.scrollY > 300);
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      // 用 requestAnimationFrame 节流，避免滚动时高频触发
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(toggleBackTop);
      }
    }, { passive: true });
    toggleBackTop();

    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const brand = document.querySelector('.brand');
      if (brand) brand.focus({ preventScroll: true });
    });
  }

  // ---------- 当前页导航高亮 ----------
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav .nav-link').forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === path) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  // ---------- 滚动进入动画 ----------
  const revealItems = document.querySelectorAll('.reveal');
  if (revealItems.length) {
    // 先由 JS 给 <html> 打上 .js 标记，CSS 才开始隐藏元素；
    // 脚本被禁用或报错时内容照常显示，不会出现空白区块
    document.documentElement.classList.add('js');

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);   // 只播一次
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

      revealItems.forEach(function (el) { io.observe(el); });
    } else {
      // 老浏览器直接显示，保证内容不丢失
      revealItems.forEach(function (el) { el.classList.add('in'); });
    }
  }
})();
