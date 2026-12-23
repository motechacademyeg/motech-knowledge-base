import {
  cleanArticle,
  parseMarkdown,
  removeArticle,
  search,
  slugify,
  splitTags,
  stats,
  toMarkdown,
  upsert,
} from './kb.js';

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'motech-kb-v1';

const SEED = [
  {
    title: 'سياسة الإجازة السنوية',
    tags: ['موارد بشرية', 'سياسات'],
    body: 'كل موظف له ٢١ يوم إجازة سنوية مدفوعة بعد إتمام سنة الخدمة.\n\nالإجازة بتتطلب قبلها ٣ أيام على الأقل، والموافقة بتوصل من المدير المباشر. الأيام اللي بتفضل بتترحّل للسنة اللي بعدها بحد أقصى ٧ أيام.',
  },
  {
    title: 'مصروفات السفر',
    tags: ['مالية'],
    body: 'التذاكر والفنادق بتتحجز من خلال الإدارة المالية.\n\nالفواتير بتتسلّم خلال ٧ أيام من العودة، وبعد كده الطلب بيتأخر أسبوعين.',
  },
  {
    title: 'الرواتب وموعد الصرف',
    tags: ['مالية', 'موارد بشرية'],
    body: 'الراتب بيتحوّل يوم ٢٨ من كل شهر، ولو اليوم ده أجازة بيتحوّل قبله بيوم عمل.\n\nأي استفسار عن الراتب يروح لمسؤول الموارد البشرية قبل نهاية الشهر.',
  },
];

let articles = load();
let selectedId = articles[0]?.id || null;
let query = '';

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw).map((item) => cleanArticle(item));
  } catch {
    /* مفيش تخزين محلي */
  }
  return SEED.map((item) => cleanArticle(item));
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
  } catch {
    /* مفيش تخزين محلي */
  }
}

function renderList() {
  const results = search(articles, query);
  const list = $('list');
  list.textContent = '';

  for (const article of results) {
    const item = document.createElement('li');
    item.setAttribute('aria-current', String(article.id === selectedId));
    const title = document.createElement('div');
    title.className = 't';
    title.textContent = article.title || 'بدون عنوان';
    const meta = document.createElement('div');
    meta.className = 'm';
    meta.textContent = article.body.slice(0, 70);
    item.append(title, meta);

    if (article.tags.length) {
      const tags = document.createElement('div');
      tags.className = 'tags';
      for (const tag of article.tags) {
        const chip = document.createElement('span');
        chip.className = 'tag';
        chip.textContent = tag;
        tags.append(chip);
      }
      item.append(tags);
    }

    item.addEventListener('click', () => {
      selectedId = article.id;
      fillEditor();
      renderList();
    });
    list.append(item);
  }

  $('empty').hidden = results.length > 0;
  const summary = stats(articles);
  $('stats').textContent = `${summary.articles} مقال · ${summary.words} كلمة · ${summary.tags} وسم`;
}

function fillEditor() {
  const article = articles.find((item) => item.id === selectedId);
  if (!article) {
    $('editor-title').textContent = 'مقال جديد';
    $('title').value = '';
    $('tags').value = '';
    $('body').value = '';
    return;
  }
  $('editor-title').textContent = article.title || 'بدون عنوان';
  $('title').value = article.title;
  $('tags').value = article.tags.join('، ');
  $('body').value = article.body;
}

$('search').addEventListener('input', () => {
  query = $('search').value;
  renderList();
});

$('new').addEventListener('click', () => {
  selectedId = null;
  fillEditor();
  $('title').focus();
  renderList();
});

$('save').addEventListener('click', () => {
  const title = $('title').value.trim();
  if (!title) {
    $('title').focus();
    return;
  }
  const article = cleanArticle({
    id: selectedId || undefined,
    title,
    tags: splitTags($('tags').value),
    body: $('body').value,
    updatedAt: new Date().toISOString(),
  });
  articles = upsert(articles, article);
  selectedId = article.id;
  save();
  fillEditor();
  renderList();
});

$('delete').addEventListener('click', () => {
  if (!selectedId) return;
  articles = removeArticle(articles, selectedId);
  selectedId = articles[0]?.id || null;
  save();
  fillEditor();
  renderList();
});

$('export').addEventListener('click', () => {
  const markdown = toMarkdown(articles, { title: 'قاعدة معرفة الفريق' });
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${slugify('قاعدة معرفة الفريق')}.md`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
});

$('import').addEventListener('click', () => {
  const parsed = parseMarkdown($('import-text').value);
  if (!parsed.length) return;
  for (const article of parsed) {
    articles = upsert(articles, { ...article, id: undefined, updatedAt: new Date().toISOString() });
  }
  selectedId = articles[0]?.id || null;
  $('import-text').value = '';
  save();
  fillEditor();
  renderList();
});

fillEditor();
renderList();
