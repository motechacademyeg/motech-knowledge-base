# المساهمة · Contributing

- بلاغ بحث: اكتب الكلمة اللي كتبتها، والمقال اللي المفروض يظهر.
- منطق البحث والتطبيع في `kb.js`؛ أي تغيير لازم يبقى معاه اختبار.
- أي تغيير في صيغة Markdown لازم يحافظ على رحلة كاملة: تصدير ثم استيراد ويرجع نفس المحتوى.
- شغّل `node --test` قبل أي Pull Request.
- مفيش مكتبات خارجية ولا خطوة بناء.

- Search bug: include the word you typed and the article that should appear.
- Search and normalization live in `kb.js`; every change needs a test.
- Any Markdown change must keep the round trip: export then import returns the same content.
- Run `node --test` before a pull request.
- No external dependencies, no build step.
