// 公開する前の機械の確かめ。まちがいがあれば、場所を出して終わる。
//   node tools/check-site.mjs
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// 公開している場所。共有用の URL だけは、相対では書けない
const SITE = 'https://hikarubrass.github.io/sample-reform-site/';
const PAGES = ['index', 'service', 'price', 'company', 'contact', '404'];
const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const html = Object.fromEntries(PAGES.map((page) => [`${page}.html`, read(`${page}.html`)]));
const wrong = [];
const check = (ok, text) => {
  if (!ok) wrong.push(text);
  return ok;
};
const idsOf = (text) => [...text.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
let links = 0;

for (const [file, text] of Object.entries(html)) {
  // リンクと読み込み: 行き先のファイルと id がある。サイトの外を指さない
  for (const [, attr, value] of text.replace(/<link rel="canonical"[^>]*>/, '').matchAll(/\s(href|src)="([^"]*)"/g)) {
    if (value.startsWith('data:')) continue;
    links++;
    if (!check(!/^([a-z]+:|\/)/i.test(value), `${file}: 相対パスではない ${attr}="${value}"`)) continue;
    const [path, id] = value.split('#');
    const target = path.split('?')[0] || file;
    if (!check(existsSync(new URL(target, root)), `${file}: ファイルがない ${value}`)) continue;
    if (id) check(idsOf(html[target] ?? '').includes(id), `${file}: id がない ${value}`);
  }
  // id の重なりと、id を使うつながり
  const ids = idsOf(text);
  check(new Set(ids).size === ids.length, `${file}: 同じ id が2つある`);
  for (const [, , value] of text.matchAll(/\s(for|aria-describedby|aria-labelledby|aria-controls)="([^"]+)"/g)) {
    for (const id of value.split(' ')) check(ids.includes(id), `${file}: つながり先がない ${id}`);
  }
  // 見出し: h1 は1つ。段を飛ばさない（template は、送信後に入れ替わる別の画面）
  for (const part of [text.replace(/<template[\s\S]*<\/template>/, ''), ...(text.match(/<template[\s\S]*<\/template>/) ?? [])]) {
    const levels = [...part.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    check(levels.filter((n) => n === 1).length === 1 && levels[0] === 1, `${file}: h1 が1つではない`);
    check(levels.every((n, i) => !i || n <= levels[i - 1] + 1), `${file}: 見出しの段が飛んでいる`);
  }
  // 共有されたときの表示: 自分の URL を指し、画像があり、題と説明がページと同じ
  if (file !== '404.html') {
    const meta = (name) => text.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)">`))?.[1];
    const url = SITE + (file === 'index.html' ? '' : file);
    const image = meta('og:image') ?? '';
    check(meta('og:url') === url && text.includes(`<link rel="canonical" href="${url}">`), `${file}: 共有用の URL がちがう`);
    check(image.startsWith(SITE) && existsSync(new URL(image.slice(SITE.length), root)), `${file}: 共有用の画像がない`);
    check(meta('og:title') === text.match(/<title>([^<]*)<\/title>/)[1] && meta('og:description') === meta('description'), `${file}: 共有用の題か説明が、ページとちがう`);
    check(meta('twitter:card') === 'summary_large_image', `${file}: twitter:card がない`);
  }
  // 見本だと分かること
  check(text.includes('<meta name="robots" content="noindex">'), `${file}: noindex がない`);
  check(text.replace(/<[^>]+>/g, '').includes('制作サンプル・架空の会社です'), `${file}: 帯がない`);
  // 言葉の区切りは nb で囲む。wbr だと、読み上げる名前に空白が入る
  check(!text.includes('<wbr'), `${file}: wbr がある`);
  check(text.includes('href="#made"') === (file !== '404.html'), `${file}: 帯のリンクの有無がちがう`);
  check(/<title>[^<]*【制作サンプル】<\/title>/.test(text), `${file}: title に【制作サンプル】がない`);
  check(!text.includes('application/ld+json'), `${file}: 構造化データがある`);
  check(text.includes('class="bar"') === (file !== 'contact.html'), `${file}: 固定バーの有無がちがう`);
}

// CSS から読む絵のファイルがある。404 は深いアドレスでも開かれるので、外のファイルを読まない
for (const [, path] of read('style.css').matchAll(/url\(([^)]+)\)/g)) {
  check(existsSync(new URL(path, root)), `style.css: 絵がない ${path}`);
}
// 上のリンクの点検は canonical を外して数えるので、404 に入っていないことをここで見る
check(!/canonical/i.test(html['404.html']), '404.html: canonical がある');
check(!/(src|href)="images\/|url\(images\/|rel="stylesheet"|<script src/.test(html['404.html']), '404.html: 外のファイルを読んでいる');

// サービスの4つの図: ラジオボタンが2つずつあり、はじめは「見て分かる所」。JavaScript がなくてもめくれる
const looks = html['service.html'].split('<fieldset class="look"').slice(1);
check(looks.length === 4, `service.html: めくる図が4つではない（${looks.length}つ）`);
for (const look of looks) {
  check(/class="shut" type="radio"[^>]* checked>/.test(look) && !/class="open" type="radio"[^>]* checked/.test(look), 'service.html: はじめの選び方がちがう');
}

// 料金: 決まっている金額＋開けてからの最大＝合計の最大。帯の割合も合う
const yen = (text) => [...text.matchAll(/[\d,]+(?=円|〜)/g)].map((m) => Number(m[0].replaceAll(',', '')));
const jobs = html['price.html'].split('<div class="job">').slice(1);
check(jobs.length === 8, `price.html: 工事が8件ではない（${jobs.length}件）`);
for (const job of jobs) {
  const name = job.match(/<h4>(.*?)<\/h4>/)[1].replace(/<[^>]+>/g, '');
  const [fixed, low, open, min, max] = yen([...job.matchAll(/class="m">(.*?)<\/dd>/g)].map((m) => m[1].replace(/<[^>]+>/g, '')).join(' '));
  check(low === 0 && min === fixed && max === fixed + open, `price.html: 合計が合わない ${name}`);
  check(job.includes(`width:${((fixed / max) * 100).toFixed(1)}%`), `price.html: 帯の割合が合わない ${name}`);
}
for (const table of html['price.html'].match(/<table>[\s\S]*?<\/table>/g)) {
  const tops = [...table.matchAll(/<td>(.*?)<\/td>/g)].map((m) => yen(m[1]).at(-1));
  const sum = tops.pop();
  check(tops.reduce((a, b) => a + b) === sum, 'price.html: 見積書の小計が合わない');
}

// 全ページ共通の部分が、parts/ と同じ
try {
  execFileSync(process.execPath, [fileURLToPath(new URL('sync-parts.mjs', import.meta.url)), '--check']);
} catch (error) {
  check(false, String(error.stdout).trim());
}

console.log(wrong.length ? wrong.join('\n') : `問題なし（${PAGES.length}ページ・リンクと読み込み${links}件・料金${jobs.length}件）`);
process.exitCode = wrong.length ? 1 : 0;
