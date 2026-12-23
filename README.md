# Your blog

This is the repository for your blog! Click *_config.yml* above to get started and fill in the details. Then click *index.md* and edit it to start creating your home page.

## Learning

`/learning/` contains 52 independent EN/TH summaries of Lilian Weng’s Lil’Log posts, with source links above each summary. Thai is the default; the language switch retains the article and remembers the selected language. The catalog supports bilingual search and topic filtering.

Edit `learning/data/articles.json`, then run `node scripts/build-learning.mjs`. Verify generated content with `node --test tests/learning.test.js`. Browser checks are in `scripts/verify-learning.mjs`; provide `PLAYWRIGHT_MODULE`, `CHROME_PATH` if needed, and `LEARNING_URL` for the served site.

Coverage checked against Lil’Log RSS and sitemap on 23 December 2026. These are concise study summaries, not full translations or copies.
