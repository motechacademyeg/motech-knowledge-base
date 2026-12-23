/* قاعدة المعرفة — منطق نقي: بحث عربي، ترتيب، Markdown. */

const TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const TATWEEL = /\u0640/g;

export function normalizeArabic(text) {
  return String(text ?? '')
    .replace(TASHKEEL, '')
    .replace(TATWEEL, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function tokenize(text) {
  const normalized = normalizeArabic(text);
  return normalized ? normalized.split(' ') : [];
}

export function wordCount(text) {
  return tokenize(text).length;
}

export function scoreArticle(article, tokens) {
  if (!tokens.length) return 0;
  const title = normalizeArabic(article.title);
  const tags = normalizeArabic((article.tags || []).join(' '));
  const body = normalizeArabic(article.body);

  let score = 0;
  for (const token of tokens) {
    if (!token) continue;
    if (title.includes(token)) score += 5;
    else if (tags.includes(token)) score += 3;
    else if (body.includes(token)) score += 1;
  }
  return score;
}

export function search(articles = [], query = '') {
  const tokens = tokenize(query);
  if (!tokens.length) {
    return [...articles].sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  }
  return articles
    .map((article) => ({ article, score: scoreArticle(article, tokens) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || String(b.article.updatedAt || '').localeCompare(String(a.article.updatedAt || '')))
    .map((item) => item.article);
}

export function splitTags(text) {
  return String(text ?? '')
    .split(/[,،\n]+/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function cleanArticle(article = {}) {
  return {
    id: article.id || `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: String(article.title ?? '').trim(),
    body: String(article.body ?? '').trim(),
    tags: Array.isArray(article.tags) ? article.tags.map((tag) => String(tag).trim()).filter(Boolean) : splitTags(article.tags),
    updatedAt: article.updatedAt || new Date().toISOString(),
  };
}

export function upsert(articles = [], article) {
  const clean = cleanArticle(article);
  const index = articles.findIndex((item) => item.id === clean.id);
  if (index === -1) return [clean, ...articles];
  const next = [...articles];
  next[index] = clean;
  return next;
}

export function removeArticle(articles = [], id) {
  return articles.filter((article) => article.id !== id);
}

export function toMarkdown(articles = [], { title = 'قاعدة المعرفة' } = {}) {
  const header = `# ${title}\n`;
  const body = articles
    .map((article) => {
      const tags = article.tags && article.tags.length ? `\n> الوسوم: ${article.tags.join('، ')}` : '';
      return `\n## ${article.title || 'بدون عنوان'}${tags}\n\n${article.body}`.trimEnd();
    })
    .join('\n');
  return `${header}${body}\n`;
}

export function parseMarkdown(text) {
  const lines = String(text ?? '').split(/\r?\n/);
  const articles = [];
  let current = null;

  for (const line of lines) {
    const heading = line.match(/^#{1,2}\s+(.+?)\s*$/);
    if (heading) {
      if (current) articles.push(cleanArticle(current));
      current = { title: heading[1], body: '', tags: [] };
      continue;
    }
    if (!current) continue;
    const tags = line.match(/^>\s*الوسوم:\s*(.+)$/);
    if (tags) {
      current.tags = splitTags(tags[1]);
      continue;
    }
    if (/^#\s+/.test(line)) continue;
    current.body = `${current.body}${current.body ? '\n' : ''}${line}`;
  }
  if (current) articles.push(cleanArticle(current));

  return articles
    .map((article) => ({ ...article, body: article.body.trim() }))
    .filter((article) => article.title && article.body);
}

export function stats(articles = []) {
  const words = articles.reduce((sum, article) => sum + wordCount(article.body), 0);
  const tags = new Set();
  for (const article of articles) for (const tag of article.tags || []) tags.add(normalizeArabic(tag));
  return { articles: articles.length, words, tags: tags.size };
}

export function slugify(text, fallback = 'kb') {
  const base = String(text ?? '')
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
    .slice(0, 60);
  return base || fallback;
}
