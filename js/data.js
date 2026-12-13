/* ============================================================
   剪纸艺坊 · 共享数据层
   - 题材 / 风格常量
   - 默认作品数组（9 件扬州剪纸）
   - localStorage 读写工具（作品数据）
   ============================================================ */

// 题材（下拉选项，含“全部题材”由页面自行补充）
const THEMES = ['吉祥寓意', '生肖动物', '人物故事', '花鸟鱼虫', '民俗节庆'];

// 风格（下拉选项，含“全部风格”由页面自行补充）
const STYLES = ['窗花', '团花', '门笺', '喜花', '礼花'];

// localStorage 键名（数据结构变更时提升版本号，避免读到旧数据）
const WORKS_KEY = 'papercut_works_v3';

// 默认作品数据（作品展示页由 JS 读取此数组动态渲染，不写死在 HTML 中）
const DEFAULT_WORKS = [
  {
    id: 1,
    title: '爆竹迎春',
    author: '扬州剪纸 · 民间藏',
    theme: '民俗节庆',
    style: '窗花',
    year: '2021',
    cover: 'images/works/w01.webp',
    description: '两个提着灯笼、点燃爆竹的娃娃，把“春”字写进了硝烟里。扬州窗花讲究“细、秀、净”，这幅却带着年画的热闹。',
  },
  {
    id: 2,
    title: '太平鼓',
    author: '扬州剪纸 · 民间藏',
    theme: '民俗节庆',
    style: '门笺',
    year: '2020',
    cover: 'images/works/w02.webp',
    description: '两人抬一面小鼓，鼓身满饰花纹。旧时年节闹社火、击鼓迎春，取“一鼓作气、岁岁太平”的意思。',
  },
  {
    id: 3,
    title: '双喜临门',
    author: '扬州剪纸 · 民间藏',
    theme: '吉祥寓意',
    style: '喜花',
    year: '2019',
    cover: 'images/works/w04.webp',
    description: '双鸟对语，拱卫中庭的“囍”字，花叶绕梁。扬州人家办喜事，喜花要贴在嫁妆、镜台与新房窗上，成双成对。',
  },
  {
    id: 4,
    title: '花轿迎亲',
    author: '扬州剪纸 · 民间藏',
    theme: '人物故事',
    style: '礼花',
    year: '2018',
    cover: 'images/works/w06.webp',
    description: '花轿居中，轿夫与仪仗分列两侧。讲究的人家会把这一套“迎亲图”剪成一整组，贴满新房的窗。',
  },
  {
    id: 5,
    title: '门神 · 执戟',
    author: '扬州剪纸 · 民间藏',
    theme: '人物故事',
    style: '门笺',
    year: '2017',
    cover: 'images/works/w08.webp',
    description: '武将横戟而立，甲片用细密排刀刻出，胡须与衣褶以锯齿纹表现。贴在门板上，驱邪纳福。',
  },
  {
    id: 6,
    title: '关公',
    author: '扬州剪纸 · 民间藏',
    theme: '人物故事',
    style: '窗花',
    year: '2016',
    cover: 'images/works/w09.webp',
    description: '披甲按刀、脚踏祥云的关公，线条刚劲。多见于岁时祭祀与商铺供奉，取忠义护佑之意。',
  },
  {
    id: 7,
    title: '连年有余',
    author: '扬州剪纸 · 民间藏',
    theme: '吉祥寓意',
    style: '窗花',
    year: '2020',
    cover: 'images/works/w11.webp',
    description: '莲花与鲤鱼同框，取“莲”谐“连”、“鱼”谐“余”之意，寄托丰衣足食、年年宽裕的心愿。',
  },
  {
    id: 8,
    title: '喜上眉梢',
    author: '扬州剪纸 · 民间藏',
    theme: '花鸟鱼虫',
    style: '团花',
    year: '2021',
    cover: 'images/works/w12.webp',
    description: '圆形团花里，喜鹊栖于梅枝，四周花叶环绕。扬州剪纸最擅长的正是这样一幅“圆而不闷、繁而不乱”的团花。',
  },
  {
    id: 9,
    title: '玉兔呈祥',
    author: '扬州剪纸 · 民间藏',
    theme: '生肖动物',
    style: '团花',
    year: '2023',
    cover: 'images/works/w15.webp',
    description: '以兔年为主题，兔身盘于花心，四周围以缠枝花。红纸剪成，喜气又不失秀气。',
  },
];

/**
 * 读取作品列表（优先 localStorage，其次默认数据）。
 * 若 localStorage 无数据，则初始化写入默认数据。
 */
function getWorks() {
  try {
    const raw = localStorage.getItem(WORKS_KEY);
    // raw === null 表示从未初始化；空数组 [] 是合法状态（用户删光自建作品时）
    if (raw !== null) {
      const list = JSON.parse(raw);
      if (Array.isArray(list)) return list;
    }
  } catch (e) {
    console.warn('读取作品数据失败，使用默认数据。', e);
  }
  saveWorks(DEFAULT_WORKS);
  return DEFAULT_WORKS.slice();
}

/**
 * 保存作品列表到 localStorage。
 * @returns {boolean} 写入成功返回 true；存储空间不足等异常返回 false
 */
function saveWorks(list) {
  try {
    localStorage.setItem(WORKS_KEY, JSON.stringify(list));
    return true;
  } catch (e) {
    // 常见于封面图片过大导致 QuotaExceededError
    console.warn('作品数据写入失败（可能超出本地存储上限）', e);
    return false;
  }
}

/** 生成一个自增 id（用于新发布的作品） */
function nextWorkId() {
  const list = getWorks();
  const max = list.reduce((m, w) => Math.max(m, Number(w.id) || 0), 0);
  return max + 1;
}

/**
 * 新增一件作品到 localStorage。
 * 用户发布的作品带 owner: true 标记，可在作品展示页删除。
 * @returns {object|null} 成功返回新作品对象；存储失败返回 null
 */
function addWork(work) {
  const list = getWorks();
  const item = Object.assign(
    { id: nextWorkId(), year: work.year || String(new Date().getFullYear()), owner: true },
    work
  );
  list.unshift(item);
  if (!saveWorks(list)) return null;   // 写入失败，交由调用方给出提示
  return item;
}

/** 删除指定 id 的作品（仅用于用户自己发布的作品） */
function deleteWork(id) {
  const list = getWorks().filter(function (w) { return String(w.id) !== String(id); });
  return saveWorks(list);
}

/** 恢复为内置的默认作品数据（清除用户发布的作品） */
function resetWorks() {
  return saveWorks(DEFAULT_WORKS.slice());
}

/** 发布页可选的预设封面（复用作品展示页的剪纸图） */
const PRESET_COVERS = DEFAULT_WORKS.map(function (w) { return w.cover; });
