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

// 404.html はどの深さのアドレスでも開かれるので、CSS などを読み込まずに中へ入れる
function inline(head) {
  const css = read('style.css').split('/* ==== 2.')[0].trimEnd();
  const icon = `data:image/svg+xml,${encodeURIComponent(read('images/icon.svg').trim())}`;
  return head
    .replace('images/icon.svg', () => icon)
    .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${indent(css, '  ')}\n</style>`)
    .replace('<script src="script.js"></script>', () => `<script>\n${indent(read('script.js'), '  ')}\n</script>`);
}

function build(page, html) {
  const markCurrent = (part) => part.replace(`href="${page}.html"`, '$& aria-current="page"');
  const next = html.replace(
    /^( *)<!-- 共通:(\S+) -->\n[\s\S]*?^ *<!-- \/共通:\2 -->/gm,
    (_, space, name) => {
      let part = read(`parts/${name}.html`);
      if (name === 'head' && page === '404') part = inline(part);
      // 今いるページの印は、メニューと固定バーの同じ行き先に付ける
      if (name === 'header') part = part.replace(/<nav[\s\S]*<\/nav>/, markCurrent);
      if (name === 'bar') part = markCurrent(part);
      // 404 には「工夫した点」の説明がないので、帯のリンクも出さない
      if (name === 'header' && page === '404') part = part.replace(/ *<a href="#made">.*\n/, '');
      return `${space}<!-- 共通:${name} -->\n${indent(part, space)}\n${space}<!-- /共通:${name} -->`;
    },
  );
  return page === '404'
    ? next.replace(/href="[^"#:]*?(?=(?:index|service|price|company|contact)\.html)/g, () => `href="${NOT_FOUND_BASE}`)
    : next;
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
