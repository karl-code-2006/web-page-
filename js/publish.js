/* ============================================================
   剪纸艺坊 · 发布作品页脚本
   - 表单校验：名称 2–20、作者 1–12、题材 / 风格必选、
     联系方式 ≤50、简介 10–200（带字数统计）
   - 封面选择：预设剪纸封面 / 本地图片上传（canvas 压缩预览）
   - 提交成功后写入 localStorage，作品可在作品展示页显示
   ============================================================ */

(function () {
  'use strict';

  const form = document.getElementById('publishForm');
  const titleEl = document.getElementById('workTitle');
  const authorEl = document.getElementById('workAuthor');
  const themeEl = document.getElementById('workTheme');
  const styleEl = document.getElementById('workStyle');
  const contactEl = document.getElementById('workContact');
  const descEl = document.getElementById('workDesc');
  const descCount = document.getElementById('descCount');
  const coverPresets = document.getElementById('coverPresets');
  const coverFile = document.getElementById('coverFile');
  const coverPreviewBox = document.getElementById('coverPreviewBox');
  const coverPreviewImg = document.getElementById('coverPreviewImg');
  const coverRemove = document.getElementById('coverRemove');
  const successBox = document.getElementById('publishSuccess');
  const errorBox = document.getElementById('publishError');
  const resetBtn = document.getElementById('publishReset');

  // 右侧实时预览
  const previewCover = document.getElementById('previewCover');
  const previewTitle = document.getElementById('previewTitle');
  const previewMeta = document.getElementById('previewMeta');
  const previewDesc = document.getElementById('previewDesc');

  // 当前选中的封面（预设路径或上传压缩后的 dataURL）
  let selectedCover = PRESET_COVERS[0];

  // 简介字数上下限（与输入框 maxlength 保持一致）
  const DESC_MIN = 10;
  const DESC_MAX = 200;

  // ---------- 下拉选项动态填充 ----------
  function fillSelect(sel, items, placeholder) {
    sel.innerHTML = '';
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = placeholder;
    ph.disabled = true;
    ph.selected = true;
    sel.appendChild(ph);
    items.forEach(function (t) {
      const o = document.createElement('option');
      o.value = t;
      o.textContent = t;
      sel.appendChild(o);
    });
  }
  fillSelect(themeEl, THEMES, '请选择题材');
  fillSelect(styleEl, STYLES, '请选择风格');

  // ---------- 预设封面 ----------
  function renderPresets() {
    coverPresets.innerHTML = '';
    PRESET_COVERS.forEach(function (src) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cover-option';
      btn.setAttribute('aria-label', '选择预设封面');
      const img = document.createElement('img');
      img.src = src;
      img.alt = '预设封面';
      img.loading = 'lazy';
      btn.appendChild(img);
      btn.addEventListener('click', function () { selectPreset(src); });
      coverPresets.appendChild(btn);
    });
    markSelected();
  }

  function markSelected() {
    Array.prototype.forEach.call(coverPresets.children, function (btn, i) {
      btn.classList.toggle('selected', PRESET_COVERS[i] === selectedCover);
    });
  }

  function selectPreset(src) {
    selectedCover = src;
    clearUpload();
    markSelected();
    updatePreview();
  }

  function clearUpload() {
    if (coverFile) coverFile.value = '';
    coverPreviewBox.classList.add('hidden');
  }

  /**
   * 用 canvas 把上传图片等比压缩到最长边 900px、JPEG 质量 0.82。
   * 目的：localStorage 容量仅约 5MB，原图 base64 极易超出配额导致保存失败。
   * @returns {Promise<string>} 压缩后的 dataURL
   */
  function compressImage(file, maxSide, quality) {
    maxSide = maxSide || 900;
    quality = quality || 0.82;
    return new Promise(function (resolve, reject) {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = function () {
        try {
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('图片无法解析'));
      };
      img.src = url;
    });
  }

  // ---------- 本地图片读取、压缩与预览 ----------
  if (coverFile) {
    coverFile.addEventListener('change', function () {
      const file = coverFile.files && coverFile.files[0];
      if (!file) return;

      if (!/^image\//.test(file.type)) {
        showError('请选择图片文件（jpg / png / gif / webp 等）。');
        coverFile.value = '';
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        showError('图片超过 10MB，请先压缩后再上传。');
        coverFile.value = '';
        return;
      }

      compressImage(file).then(function (dataUrl) {
        selectedCover = dataUrl;
        coverPreviewImg.src = dataUrl;
        coverPreviewBox.classList.remove('hidden');
        Array.prototype.forEach.call(coverPresets.children, function (btn) {
          btn.classList.remove('selected');
        });
        hideError();
        updatePreview();
      }).catch(function (err) {
        console.warn('图片处理失败', err);
        showError('图片读取失败，请换一张图片重试。');
        coverFile.value = '';
      });
    });
  }

  if (coverRemove) {
    coverRemove.addEventListener('click', function () {
      clearUpload();
      selectPreset(PRESET_COVERS[0]);
    });
  }

  // 简介字数统计
  if (descEl && descCount) {
    descEl.addEventListener('input', function () {
      descCount.textContent = String(descEl.value.length);
    });
  }

  // ---------- 右侧实时预览 ----------
  function updatePreview() {
    if (!previewCover) return;
    previewCover.src = selectedCover;

    const t = titleEl.value.trim();
    previewTitle.textContent = t || '未命名作品';

    const meta = [themeEl.value, styleEl.value].filter(Boolean).join(' · ');
    previewMeta.textContent = meta || '题材 / 风格';

    const d = descEl.value.trim();
    previewDesc.textContent = d || '填写左侧表单，这里会实时显示作品在展厅里的样子。';
  }

  ['input', 'change'].forEach(function (evt) {
    if (titleEl) titleEl.addEventListener(evt, updatePreview);
    if (descEl) descEl.addEventListener(evt, updatePreview);
    if (themeEl) themeEl.addEventListener(evt, updatePreview);
    if (styleEl) styleEl.addEventListener(evt, updatePreview);
  });

  function setError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
  }

  // 顶部整块提示（成功 / 失败）
  function showError(msg) {
    if (!errorBox) return;
    errorBox.textContent = msg;
    errorBox.classList.remove('hidden');
  }
  function hideError() {
    if (!errorBox) return;
    errorBox.classList.add('hidden');
    errorBox.textContent = '';
  }
  function showSuccess() {
    if (!successBox) return;
    successBox.classList.remove('hidden');
    window.setTimeout(function () {
      successBox.classList.add('hidden');
    }, 4000);
  }

  // ---------- 前端校验 ----------
  function validate() {
    let ok = true;
    const t = titleEl.value.trim();
    const a = authorEl.value.trim();
    const th = themeEl.value;
    const st = styleEl.value;
    const contact = contactEl.value.trim();
    const d = descEl.value.trim();

    if (!t) { setError('titleError', '作品名称不能为空'); ok = false; }
    else if (t.length < 2 || t.length > 20) { setError('titleError', '作品名称需为 2–20 个字'); ok = false; }
    else setError('titleError', '');

    if (!a) { setError('authorError', '作者 / 传承人不能为空'); ok = false; }
    else if (a.length > 12) { setError('authorError', '作者 / 传承人需为 1–12 个字'); ok = false; }
    else setError('authorError', '');

    if (!th) { setError('themeError', '请选择题材'); ok = false; }
    else setError('themeError', '');

    if (!st) { setError('styleError', '请选择风格'); ok = false; }
    else setError('styleError', '');

    if (contact.length > 50) { setError('contactError', '联系方式不超过 50 个字'); ok = false; }
    else setError('contactError', '');

    if (!d) { setError('descError', '作品简介不能为空'); ok = false; }
    else if (d.length < DESC_MIN || d.length > DESC_MAX) { setError('descError', '作品简介需为 10–200 个字'); ok = false; }
    else setError('descError', '');

    return ok;
  }

  // 重置封面 / 下拉 / 字数 / 错误
  function resetUI() {
    fillSelect(themeEl, THEMES, '请选择题材');
    fillSelect(styleEl, STYLES, '请选择风格');
    descCount.textContent = '0';
    clearUpload();
    selectPreset(PRESET_COVERS[0]);
    ['titleError', 'authorError', 'themeError', 'styleError', 'contactError', 'descError'].forEach(function (id) {
      setError(id, '');
    });
    updatePreview();
  }

  // ---------- 提交 ----------
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      hideError();
      if (!validate()) return;

      const work = {
        title: titleEl.value.trim(),
        author: authorEl.value.trim(),
        theme: themeEl.value,
        style: styleEl.value,
        contact: contactEl.value.trim(),
        description: descEl.value.trim(),
        cover: selectedCover
      };

      // data.js：写入 localStorage，自增 id 并补全年份；写入失败返回 null
      const saved = addWork(work);
      if (!saved) {
        showError('作品保存失败：浏览器本地存储空间不足。请换一张更小的封面图片，' +
          '或到「作品展示」页点「恢复默认数据」释放空间后重试。');
        errorBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
      }

      showSuccess();
      form.reset();
      resetUI();
      successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  // 清空重填
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      if (successBox) successBox.classList.add('hidden');
      hideError();
      setTimeout(resetUI, 0);
    });
  }

  renderPresets();
  updatePreview();
})();
