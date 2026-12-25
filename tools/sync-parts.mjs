// 全ページ共通の部分（parts/）を、各ページの「共通:名前」の印の間へ写す。
//   node tools/sync-parts.mjs           写す
//   node tools/sync-parts.mjs --check   写し忘れがないかを見るだけ
// 公開するのは書き込み済みの HTML なので、サーバーでこれを動かす必要はない。
import { readFileSync, writeFileSync } from 'node:fs';

// 404.html のリンクの頭に付ける道。公開する場所が決まったら '/フォルダ名/' と書くと、
// 深いアドレスで開かれ、JavaScript も動かないときにもリンクが切れない。空なら相対パスのまま。
const NOT_FOUND_BASE = '';

const PAGES = ['index', 'service', 'price', 'company', 'contact', '404'];
const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n');
const indent = (text, space) => text.trimEnd().replace(/^(?=.)/gm, space);

// 404.html はどの深さのアドレスでも開かれるので、CSS・絵・script を読み込まずに中へ入れる
const dataUri = (path) =>
  `data:image/svg+xml,${read(path).trim().replaceAll('"', "'").replace(/[%#<>]/g, encodeURIComponent)}`;
const inlineImages = (text) =>
  text
    .replace(/url\((images\/[^)]+)\)/g, (_, path) => `url("${dataUri(path)}")`)
    .replace(/(src|href)="(images\/[^"]+)"/g, (_, attr, path) => `${attr}="${dataUri(path)}"`);

// CSS を、いちばん外側の { } ごとに分ける
function rulesOf(css) {
  const rules = [];
  let depth = 0;
  let start = 0;
  let open = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === '{' && !depth++) open = i;
    if (css[i] === '}' && !--depth) {
      rules.push({ head: css.slice(start, open).trim(), body: css.slice(open + 1, i).trim() });
      start = i + 1;
    }
  }
  return rules;
}

// style.css から、html に出てくる class・id だけの決まりを抜き出す（js は script.js が付ける class）
function usedCss(css, html) {
  const names = new Set(['js', ...[...html.matchAll(/\b(?:class|id)="([^"]+)"/g)].flatMap((m) => m[1].split(' '))]);
  const isUsed = (selector) => [...selector.matchAll(/[.#]([a-z][\w-]*)/gi)].every((m) => names.has(m[1]));
  const pick = (text) =>
    rulesOf(text).flatMap(({ head, body }) => {
      if (head.startsWith('@media')) {
        const inner = pick(body);
        return inner.length ? [`${head} {`, ...inner.map((line) => `  ${line}`), '}'] : [];
      }
      if (head.startsWith('@')) return []; // 404 には動く絵がない
      const selectors = head.split(/,\s*(?![^(]*\))/).filter(isUsed);
      return selectors.length ? [`${selectors.join(', ')} { ${body.replace(/\s*\n\s*/g, ' ')} }`] : [];
    });
  return inlineImages(pick(css.replace(/\/\*[\s\S]*?\*\//g, '')).join('\n'));
}

const inlineHead = (head, html) =>
  head
    .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${indent(usedCss(read('style.css'), html), '  ')}\n</style>`)
    .replace('<script src="script.js"></script>', () => `<script>\n${indent(read('script.js'), '  ')}\n</script>`);

function build(page, html) {
  const markCurrent = (part) => part.replace(`href="${page}.html"`, '$& aria-current="page"');
  const next = html.replace(
    /^( *)<!-- 共通:(\S+) -->\n[\s\S]*?^ *<!-- \/共通:\2 -->/gm,
    (_, space, name) => {
      let part = read(`parts/${name}.html`);
      if (page === '404') part = inlineImages(part);
      // 今いるページの印は、メニューと固定バーの同じ行き先に付ける
      if (name === 'header') part = part.replace(/<nav[\s\S]*<\/nav>/, markCurrent);
      if (name === 'bar') part = markCurrent(part);
      // 404 には「工夫した点」の説明がないので、帯のリンクも出さない
      if (name === 'header' && page === '404') part = part.replace(/ *<a href="#made">.*\n/, '');
      return `${space}<!-- 共通:${name} -->\n${indent(part, space)}\n${space}<!-- /共通:${name} -->`;
    },
  );
  if (page !== '404') return next;
  // CSS は、ほかの部分が入ったあとの本文を見て選ぶ
  return next
    .replace(/^( *)<!-- 共通:head -->\n[\s\S]*?^ *<!-- \/共通:head -->/m, (_, space) => {
      const head = inlineHead(inlineImages(read('parts/head.html')), next.slice(next.indexOf('<body')));
      return `${space}<!-- 共通:head -->\n${indent(head, space)}\n${space}<!-- /共通:head -->`;
    })
    .replace(/href="[^"#:]*?(?=(?:index|service|price|company|contact)\.html)/g, () => `href="${NOT_FOUND_BASE}`);
}

const check = process.argv.includes('--check');
let stale = 0;
for (const page of PAGES) {
  const before = read(`${page}.html`);
  const after = build(page, before);
  if (before === after) continue;
  stale++;
  console.log(`${check ? '共通の部分が古い' : '書き直した'}: ${page}.html`);
  if (!check) writeFileSync(new URL(`${page}.html`, root), after);
}
if (!stale) console.log('全ページの共通の部分は、parts/ と同じ');
if (check && stale) process.exitCode = 1;
