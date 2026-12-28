// Writes two small pages per language into the finished build: "de/index.html" for links to a shared
// appointment and "de/app/index.html" for recommending the app. Messengers read their title, text and
// picture, everybody else goes on to the app.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The finished site, and the folder that `npm run preview` serves.
const FOLDERS = ['build', '.svelte-kit/output/client'];
const TEXTS = 'src/lib/i18n';

const escape = text => text.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
// The same picture as for the app itself, see src/app.html.
const picture = readFileSync('build/index.html', 'utf8').match(/<meta (?:property="og:image|name="twitter:)[^>]*>/g).join('\n    ');

const languages = readdirSync(TEXTS).filter(file => file.endsWith('.json')).map(file => file.slice(0, -5));
const page = (lang, title, description, app) => `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <link rel="icon" href="${app}favicon.png" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Helioporeo" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    ${picture}
    <script>location.replace("${app}" + location.hash);</script>
  </head>
  <body><a href="${app}">Helioporeo</a></body>
</html>
`;

for (const lang of languages) {
  const texts = JSON.parse(readFileSync(join(TEXTS, `${lang}.json`), 'utf8'));
  const pages = {
    [lang]: page(lang, escape(texts['link.title']), escape(texts['link.description']), '../'),
    [join(lang, 'app')]: page(lang, escape(texts['recommend.title']), escape(texts['recommend.description']), '../../'),
  };
  for (const folder of FOLDERS) {
    for (const [path, content] of Object.entries(pages)) {
      mkdirSync(join(folder, path), { recursive: true });
      writeFileSync(join(folder, path, 'index.html'), content);
    }
  }
}
console.log(`Pages for shared links: ${languages.length} languages`);
