/* ============================================================
   剪纸艺坊 · 交流互动页脚本
   - 前端校验：昵称 1–12 字、留言内容 2–300 字
   - 校验失败显示错误提示并阻止提交
   - 校验通过后动态创建留言卡片插入列表
   - 留言数据用 localStorage 保存，刷新后仍能显示
   ============================================================ */

(function () {
  'use strict';

  const MSG_KEY = 'papercut_messages';

  const form = document.getElementById('messageForm');
  const nickname = document.getElementById('nickname');
  const content = document.getElementById('content');
  const nickErr = document.getElementById('nicknameError');
  const contentErr = document.getElementById('contentError');
  const contentCount = document.getElementById('contentCount');
  const listBox = document.getElementById('messageList');
  const emptyBox = document.getElementById('messageEmpty');
  const countBadge = document.getElementById('messageCount');

  // 读取留言
  function getMessages() {
    try {
      const raw = localStorage.getItem(MSG_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (e) {
      console.warn('读取留言失败', e);
    }
    return [];
  }

  // 保存留言
  function saveMessages(list) {
    try {
      localStorage.setItem(MSG_KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      console.warn('保存留言失败', e);
      return false;
    }
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function formatTime(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  // 动态创建留言卡片（textContent，避免注入）
  function createMessageCard(m, isNew) {
    const card = document.createElement('div');
    card.className = 'message-card';
    if (isNew) card.classList.add('is-new');

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = (m.nickname || '匿').charAt(0);

    const body = document.createElement('div');
    body.className = 'message-body';

    const head = document.createElement('div');
    head.className = 'message-head';
    const nick = document.createElement('span');
    nick.className = 'message-nick';
    nick.textContent = m.nickname;
    const time = document.createElement('span');
    time.className = 'message-time';
    time.textContent = m.time;
    head.appendChild(nick);
    head.appendChild(time);

    const text = document.createElement('p');
    text.className = 'message-text';
    text.textContent = m.content;

    body.appendChild(head);
    body.appendChild(text);
    card.appendChild(avatar);
    card.appendChild(body);
    return card;
  }

  // 渲染留言列表（newId 用于标记刚提交的那条，只让它播放入场动画）
  function render(newId) {
    const list = getMessages();
    listBox.innerHTML = '';
    countBadge.textContent = String(list.length);
    if (!list.length) {
      emptyBox.classList.remove('hidden');
      return;
    }
    emptyBox.classList.add('hidden');
    const frag = document.createDocumentFragment();
    list.forEach(function (m) {
      frag.appendChild(createMessageCard(m, newId && m.id === newId));
    });
    listBox.appendChild(frag);
  }

  function setError(el, msg) { if (el) el.textContent = msg; }

  // 前端校验
  function validate() {
    let ok = true;
    const n = nickname.value.trim();
    const c = content.value.trim();

    if (!n) { setError(nickErr, '昵称不能为空'); ok = false; }
    else if (n.length > 12) { setError(nickErr, '昵称长度需为 1–12 个字'); ok = false; }
    else { setError(nickErr, ''); }

    if (!c) { setError(contentErr, '留言内容不能为空'); ok = false; }
    else if (c.length < 2 || c.length > 300) { setError(contentErr, '留言内容长度需为 2–300 个字'); ok = false; }
    else { setError(contentErr, ''); }

    return ok;
  }

  // 实时字数统计
  if (content && contentCount) {
    content.addEventListener('input', function () {
      contentCount.textContent = String(content.value.length);
    });
  }

  // 输入时清除对应错误提示
  if (nickname) nickname.addEventListener('input', function () { setError(nickErr, ''); });
  if (content) content.addEventListener('input', function () { setError(contentErr, ''); });

  // 提交
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) return;

      const msg = {
        id: Date.now(),
        nickname: nickname.value.trim(),
        content: content.value.trim(),
        time: formatTime(new Date())
      };
      const list = getMessages();
      list.unshift(msg);
      if (!saveMessages(list)) {
        setError(contentErr, '本地存储空间不足，留言未能保存。');
        return;
      }
      render(msg.id);

      form.reset();
      contentCount.textContent = '0';
      listBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  render();
})();
