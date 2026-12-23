import test from 'node:test';
import assert from 'node:assert/strict';

import {
  cleanArticle,
  normalizeArabic,
  parseMarkdown,
  removeArticle,
  search,
  slugify,
  splitTags,
  stats,
  toMarkdown,
  tokenize,
  upsert,
  wordCount,
} from './kb.js';

test('normalizeArabic بيوحّد الهمزات والتاء المربوطة', () => {
  assert.equal(normalizeArabic('إجازة'), 'اجازه');
  assert.equal(normalizeArabic('مُوَظَّف'), 'موظف');
  assert.equal(normalizeArabic('على'), 'علي');
});

test('tokenize بيقسم على المسافات بعد التطبيع', () => {
  assert.deepEqual(tokenize('سياسة الإجازة'), ['سياسه', 'الاجازه']);
  assert.deepEqual(tokenize(''), []);
});

test('wordCount بيعد الكلمات', () => {
  assert.equal(wordCount('سياسة الإجازة السنوية'), 3);
});

test('search بيلاقي بالهمزة والتاء المربوطة', () => {
  const articles = [
    { id: '1', title: 'سياسة الإجازة', body: 'الإجازة السنوية ٢١ يوم', tags: ['موارد بشرية'] },
    { id: '2', title: 'مصروفات السفر', body: 'التذاكر والفنادق', tags: ['مالية'] },
  ];
  assert.deepEqual(search(articles, 'اجازة').map((a) => a.id), ['1']);
  assert.deepEqual(search(articles, 'سفر').map((a) => a.id), ['2']);
  assert.deepEqual(search(articles, 'شيء غير موجود'), []);
});

test('search بيرتّب العنوان أهم من الوسم أهم من النص', () => {
  const articles = [
    { id: 'body', title: 'ملاحظات', body: 'فيه كلام عن الرواتب', tags: [] },
    { id: 'tag', title: 'ملاحظات تانية', body: 'كلام', tags: ['رواتب'] },
    { id: 'title', title: 'الرواتب', body: 'كلام', tags: [] },
  ];
  assert.deepEqual(search(articles, 'رواتب').map((a) => a.id), ['title', 'tag', 'body']);
});

test('search بكلمات متعددة بيجمع النقاط', () => {
  const articles = [
    { id: 'both', title: 'الإجازة المرضية', body: 'شروط الإجازة', tags: ['صحة'] },
    { id: 'one', title: 'الإجازة السنوية', body: 'شروط', tags: [] },
  ];
  assert.deepEqual(search(articles, 'اجازة مرضية').map((a) => a.id), ['both', 'one']);
});

test('search بترتيب الأحدث لما البحث فاضي', () => {
  const articles = [
    { id: 'old', title: 'قديم', body: 'x', updatedAt: '2026-01-01T00:00:00.000Z' },
    { id: 'new', title: 'جديد', body: 'y', updatedAt: '2026-06-01T00:00:00.000Z' },
  ];
  assert.deepEqual(search(articles, '').map((a) => a.id), ['new', 'old']);
});

test('splitTags بيقسم على الفاصلة العربية', () => {
  assert.deepEqual(splitTags('مالية، موارد بشرية, سياسات'), ['مالية', 'موارد بشرية', 'سياسات']);
});

test('cleanArticle بينضّف ويحط id ووقت', () => {
  const article = cleanArticle({ title: '  عنوان ', body: ' نص ', tags: 'أ، ب' });
  assert.equal(article.title, 'عنوان');
  assert.deepEqual(article.tags, ['أ', 'ب']);
  assert.ok(article.id);
  assert.ok(article.updatedAt);
});

test('upsert بيضيف ويحدّث', () => {
  const first = upsert([], { title: 'أ', body: '1' });
  assert.equal(first.length, 1);
  const updated = upsert(first, { ...first[0], title: 'أ معدّل' });
  assert.equal(updated.length, 1);
  assert.equal(updated[0].title, 'أ معدّل');
});

test('removeArticle بيشيل', () => {
  const articles = [{ id: '1' }, { id: '2' }];
  assert.deepEqual(removeArticle(articles, '1').map((a) => a.id), ['2']);
});

test('toMarkdown بيطلع عناوين ووسوم', () => {
  const markdown = toMarkdown([
    { title: 'سياسة الإجازة', body: 'النص', tags: ['موارد بشرية'] },
    { title: 'بدون وسوم', body: 'نص تاني', tags: [] },
  ], { title: 'قاعدة الفريق' });
  assert.ok(markdown.startsWith('# قاعدة الفريق'));
  assert.ok(markdown.includes('## سياسة الإجازة'));
  assert.ok(markdown.includes('> الوسوم: موارد بشرية'));
  assert.ok(markdown.includes('## بدون وسوم'));
});

test('parseMarkdown بيرجع المقالات من Markdown', () => {
  const markdown = '# قاعدة\n\n## أول\n\n> الوسوم: أ، ب\n\nنص أول\n\n## تاني\n\nنص تاني';
  const articles = parseMarkdown(markdown);
  assert.equal(articles.length, 2);
  assert.equal(articles[0].title, 'أول');
  assert.deepEqual(articles[0].tags, ['أ', 'ب']);
  assert.equal(articles[1].body, 'نص تاني');
});

test('toMarkdown وبعدها parseMarkdown بيرجعوا نفس المحتوى', () => {
  const original = [
    { title: 'سياسة', body: 'سطر أول\nسطر تاني', tags: ['مالية'] },
  ];
  const back = parseMarkdown(toMarkdown(original));
  assert.equal(back.length, 1);
  assert.equal(back[0].title, 'سياسة');
  assert.ok(back[0].body.includes('سطر تاني'));
});

test('stats بيجمع الأرقام', () => {
  const result = stats([
    { title: 'أ', body: 'كلمة كلمة', tags: ['x'] },
    { title: 'ب', body: 'كلمة', tags: ['x', 'y'] },
  ]);
  assert.equal(result.articles, 2);
  assert.equal(result.words, 3);
  assert.equal(result.tags, 2);
});

test('slugify بينضّف اسم الملف', () => {
  assert.equal(slugify('قاعدة الفريق'), 'قاعدة-الفريق');
  assert.equal(slugify(''), 'kb');
});
