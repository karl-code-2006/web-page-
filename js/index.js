/* ============================================================
   剪纸艺坊 · 首页轮播图脚本
   - 原生 JS：DOM 动态创建圆点、setInterval 自动播放、
     transition 过渡、鼠标悬停暂停、左右箭头切换
   - 增强：触摸滑动、键盘方向键、切到后台自动暂停
   ============================================================ */

(function () {
  'use strict';

  const track = document.getElementById('carouselTrack');
  if (!track) return;

  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const dotsBox = document.getElementById('carouselDots');
  const carousel = document.getElementById('carousel');

  const total = track.children.length;

  let index = 0;
  let timer = null;

  // 自动播放间隔（毫秒）
  const INTERVAL = 5000;

  // 动态生成指示圆点
  const dots = [];
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot';
    dot.setAttribute('aria-label', '第 ' + (i + 1) + ' 张');
    dot.addEventListener('click', function () {
      goTo(i);
      restart();
    });
    dotsBox.appendChild(dot);
    dots.push(dot);
  }

  function render() {
    track.style.transform = 'translateX(-' + (index * 100) + '%)';
    dots.forEach(function (d, i) {
      const active = i === index;
      d.classList.toggle('active', active);
      if (active) {
        d.setAttribute('aria-current', 'true');
      } else {
        d.removeAttribute('aria-current');
      }
    });
  }

  function goTo(i) {
    index = (i + total) % total;
    render();
  }

  function play() {
    stop();
    timer = setInterval(function () {
      goTo(index + 1);
    }, INTERVAL);
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function restart() {
    play();
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { goTo(index - 1); restart(); });
  if (nextBtn) nextBtn.addEventListener('click', function () { goTo(index + 1); restart(); });

  if (carousel) {
    // 鼠标悬停暂停，移出恢复
    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', play);

    // ---------- 触摸滑动（移动端） ----------
    let startX = 0;
    let startY = 0;
    let deltaX = 0;
    let dragging = false;

    carousel.addEventListener('touchstart', function (e) {
      const t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      deltaX = 0;
      dragging = true;
      stop();
    }, { passive: true });

    carousel.addEventListener('touchmove', function (e) {
      if (!dragging) return;
      const t = e.touches[0];
      deltaX = t.clientX - startX;
      const deltaY = t.clientY - startY;
      // 横向滑动幅度明显大于纵向时，阻止页面纵向滚动干扰
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 12) {
        e.preventDefault();
      }
    }, { passive: false });

    carousel.addEventListener('touchend', function () {
      if (!dragging) return;
      dragging = false;
      if (deltaX < -40) {
        goTo(index + 1);
      } else if (deltaX > 40) {
        goTo(index - 1);
      }
      play();
    });

    carousel.addEventListener('touchcancel', function () {
      dragging = false;
      play();
    });

    // ---------- 键盘左右方向键 ----------
    carousel.setAttribute('tabindex', '0');
    carousel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(index - 1);
        restart();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goTo(index + 1);
        restart();
      }
    });
  }

  // 切到后台标签页时停止计时器，回来后恢复
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      stop();
    } else {
      play();
    }
  });

  render();
  play();
})();
