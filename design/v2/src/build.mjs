// デザイン案のページを html/ に書き出す。node src/build.mjs
import fs from 'node:fs';
const t = (n) => fs.readFileSync(new URL('text/' + n + '.html', import.meta.url), 'utf8').trim();
const S = '../svg/';
const img = (n, c = '', alt = '') => `<img${c ? ` class="${c}"` : ''} src="${S}${n}.svg" alt="${alt}">`;
const h = (s) => s.split('/').map((x) => `<span class="b">${x.replaceAll('_', '<wbr>')}</span>`).join('');
const w = (s) => s.replaceAll('_', '<wbr>');
const peel = (k, front = 1) => `<div class="peel" aria-hidden="true">${img(k + '-in')}${img(k + '-face', 'face')}${img('flap', 'flap')}${front ? img(k + '-front') : ''}</div>`;
const PAGES = [['index', 'トップ'], ['service', 'サービス'], ['price', '料金の目安'], ['company', '会社案内'], ['contact', 'お問い合わせ']];
const links = (li, cur) => PAGES.map(([p, n]) => { const a = `<a href="${p}.html"${p === cur ? ' aria-current="page"' : ''}>${n}</a>`; return li ? `<li>${a}</li>` : a; }).join('\n');
const TITLE = {
  index: 'カベノウチ住まい店｜壁の中の話を先にするリフォーム【制作サンプル】',
  service: 'サービス｜お風呂・台所・床・手すりの工事｜カベノウチ住まい店【制作サンプル】',
  price: '料金の目安｜決まっている金額と、開けてから決まる金額｜カベノウチ住まい店【制作サンプル】',
  company: '会社案内｜仕事の決めごとと、受けない工事｜カベノウチ住まい店【制作サンプル】',
  contact: 'お問い合わせ｜カベノウチ住まい店【制作サンプル】', 404: 'ページが見つかりません｜カベノウチ住まい店【制作サンプル】',
};
const MADE = {
  index: '工事の名前が並んでいるだけだと、どれを頼めばよいか迷います。そこで、困っている場所から選べるようにしました。会社の特徴は「先に話す」の1つにしぼり、言葉と、めくれる壁紙の絵で伝えています。',
  service: '工事の種類が多くても探しやすいよう、家の場所で4つに分けました。どの場所も同じ順番で説明しているので、比べながら読めます。',
  price: '「料金は家によって違う」とだけ書くと、問い合わせをためらわせてしまいます。そこで、決まっている金額と、あとから決まる金額に分けました。スマホでは、工事ごとに縦に読めます。',
  company: '会社の名前と場所だけでは、頼んだあとのことが分かりません。仕事の決めごとと受けない工事を書き、頼む前に、合う会社かどうかを考えられるようにしました。',
  contact: '欄が多いと、書くのが大変です。必ず入力する欄は4つにしぼりました。サービスや料金で場所ごとの説明から進むと、その場所が選ばれています。選ばずに来ても、ここで選べます。',
};
const call = `<section class="call leafy"><div class="in"><div><h2>${h('工事を_するか、/決めて_いなくても/大丈夫_です。')}</h2>
<p class="lead">「床が沈む」だけでも相談できます。家を見て、分かることと分からないことを分けてお伝えします。</p></div>
<div><a class="btn" href="contact.html"><span>困っている所を<wbr>相談する</span></a></div></div></section>`;
const page = (p, main, { bar = true, foot = true, end = '' } = {}) => `<!DOCTYPE html>
<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${TITLE[p]}</title><link rel="stylesheet" href="style.css"><script src="../../../script.js"></script></head>
<body${bar ? ' class="has-bar"' : ''}>
<a class="skip" href="#main">本文へ進む</a>
<header><div class="band"><span>制作サンプル・架空の会社です</span>${MADE[p] ? '<a href="#made">工夫した点</a>' : ''}</div>
<div class="head"><div class="in"><a class="logo" href="index.html"><i></i><span>カベノウチ<wbr>住まい店</span></a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav">メニュー</button>
<nav class="nav" id="nav" aria-label="メニュー">${links(0, p)}</nav>
<a class="btn pc" href="contact.html"><span>困っている所を<wbr>相談する</span></a></div></div></header>
<main id="main">${main}</main>
${MADE[p] ? `<aside class="made"><div class="in"><details><summary>このページで工夫した点</summary><p id="made">${MADE[p]}</p></details></div></aside>` : ''}
<footer class="foot"><div class="in"><a class="logo" href="index.html"><i></i><span>カベノウチ<wbr>住まい店</span></a><p>家の中の、水まわり・床・壁・手すりの工事</p>
<ul>${links(1)}</ul>
<p class="about"><b>この見本について</b><br>このサイトは、ホームページ制作の見本です。会社名・サービス・金額・地域はすべて架空で、工事の受付はしていません。電話番号と住所は載せていません。</p></div></footer>
${bar ? `<div class="bar"><a class="btn2" href="price.html"${p === 'price' ? ' aria-current="page"' : ''}>料金の目安</a><a class="btn" href="contact.html">相談する</a></div>` : ''}${end}
</body></html>
`;
const STEPS = ['開ける', '止まる', '写真で_見せる', '返事を_もらう', '進む'];
const steps = (c) => `<ol class="${c}">${STEPS.map((s, i) => `<li>${img('step-' + (i + 1))}<span>${w(s)}</span></li>`).join('')}</ol>`;

/* ---- トップ ---- */
const TOP = [['bath', 'お風呂・_洗面', 'お風呂が寒い。洗面台の下がぬれている。'], ['kitchen', '台所・_トイレ', '流し台が古くなった。トイレの床が気になる。'], ['floor', '床・壁', '歩くと床が沈む。壁紙がはがれてきた。'], ['handrail', '手すり・_段差', '立ち上がるときにつかまりたい。敷居でつまずく。']];
const plain = (s) => s.replaceAll('_', '');
const index = page('index', `
<section class="hero" ><div class="face leafy"><i></i></div><div class="inside" role="img" aria-label="壁紙の角がめくれて、中の柱、水の管、電線が見えている絵。壁紙の上の点線は、裏に隠れている柱や管の続きを示している。"></div><div class="flap"></div><div class="baseboard"></div>
<div class="t"><p class="small">お風呂・台所・床・手すりのリフォーム</p><h1>${h('壁の中の/話を、/先に_します。').replace('</span><span class="b">話を、', '<wbr>話を、')}</h1>
<p class="sub">壁や床には、開けないと分からない所があります。その場所と、増えるかもしれない金額を、工事を決める前にお伝えします。</p>
<div class="act"><a class="btn" href="contact.html"><span>困っている所を<wbr>相談する</span></a><a class="link" href="price.html">料金の目安を見る</a></div></div></section>
<div class="in key"><span><i></i>実線は、表から見える所。</span><span class="o"><i></i>点線は、壁や床の中の見えない所。</span></div>
<section class="sec where"><div class="in"><h2>${h('困って_いるのは、/どこですか。')}</h2><p class="lead">近いものを選んでください。</p></div>
<ol>${TOP.map(([k, n, d]) => `<li>${peel(k)}<div class="d"><h3>${w(n)}</h3><p>${d}</p><a class="link" href="service.html#${k}">${plain(n)}の工事を見る</a></div></li>`).join('')}</ol>
<div class="in more"><p>どれか分からなくても大丈夫です。</p><a class="link" href="contact.html">場所を決めずに相談する</a></div></section>
<section class="sec worry"><div class="in split"><h2>${h('工事の_途中で、/金額に/おどろかない_ために。')}</h2><div><p>古いお風呂を外したら、柱の下が傷んでいた。リフォームでは、こうしたことが起こります。</p><p>だから、起こりそうなことは、見積もりのときに話します。</p></div></div></section>
<section class="sec quote"><div class="in split"><div><h2>${h('見積書を、/2つに分けて/出します。')}</h2><a class="link" href="price.html#example">お風呂の見積書の例を見る</a></div>
<div class="papers"><div class="sheet"><h3>${w('決まっている_金額')}</h3><p>見て、測って、決められる分です。変える必要が出たときは、先に理由を話し、見積もりを作り直します。</p></div>
<div class="sheet o"><h3>${w('開けてから_決まる_金額')}</h3><p>壁や床の中を見て決まる分です。0円からいくらまでかを、先に書きます。直す所がなければ、いただきません。</p>${img('corner')}</div></div></div></section>
<section class="sec stop"><div class="in"><h2>${h('直す所が_見つかったら、/いったん/手を_止めます。')}</h2>${steps('steps')}<div class="txt"><p>見つかった所の写真と、直す金額をお見せします。返事をもらうまで、その部分の工事は進めません。</p><a class="link" href="company.html#rules">仕事の決めごとを見る</a></div></div></section>
<section class="sec flow"><div class="in split"><h2>${h('相談から/工事まで')}</h2><div>${t('flow')}</div></div></section>${call}`);

/* ---- サービス ---- */
const L = (n, c, st) => `<span class="lab ${c}" style="${st}">${n}</span>`;
const pos = (x, y, l, x2, y2, l2) => `--x:${x}%;--y:${y}%` + (l ? `;--l:calc(${l}cqw - 12px)` : '') + (x2 ? `;--x2:${x2}%;--y2:${y2}%` : '') + (l2 ? `;--l2:calc(${l2}cqw - 12px)` : '');
const PL = [
  { k: 'bath', n: 'お風呂・_洗面', alt: 'お風呂を横から切った図。浴そうと壁は実線、壁の裏の柱、床下の土台、排水の管は点線で描かれている。',
    labs: [L('窓', '', pos(18.1, 17.3)), L('浴そう', '', pos(23.8, 51)), L('柱', 'h', pos(49.6, 13, 0, 92, 41)), L('土台', 'h', pos(12, 72.4, 0, 91, 72.4)), L('排水の管', 'h u', pos(19, 91, 5.5, 76, 94, 6.6))],
    when: 'お風呂が寒い。タイルのひびが気になる。洗面台の下がぬれている。', can: ['お風呂の入れ替え', '洗面台の取りかえ', '洗面所の床と壁の張りかえ'], see: '広さ、入口の段差、窓の位置、今ある設備の大きさ', open: 'タイルの裏の柱、床の下の土台、排水の管の傷み',
    first: 'タイル張りの古いお風呂では、裏側の木が湿気で傷んでいることがあります。点検口があれば、見積もりの前に床下も見ます。', days: 'お風呂は4〜6日、洗面台は1日' },
  { k: 'kitchen', n: '台所・_トイレ', alt: '台所を横から切った図。流し台は実線、壁の中の水の管と床下の排水の管は点線で描かれている。',
    labs: [L('流し台', '', pos(26.2, 48)), L('壁の中の水の管', 'h d', pos(66, 37, 9.5, 80, 33, 12.8)), L('床下の排水の管', 'h u', pos(28, 93, 6.5, 76, 94, 6.6))],
    when: '流し台の扉が閉まりにくい。掃除しやすいトイレに替えたい。', can: ['流し台の入れ替え（同じ場所）', 'トイレの取りかえ', '台所とトイレの床の張りかえ'], see: '流し台の幅、コンセントの位置、トイレの広さ', open: '壁の中の水の管、床下の排水の管、トイレの下の床板',
    first: '同じ大きさの流し台でも、管の位置が合わず、つなぎ直しが要ることがあります。管の位置は、流し台の下から見える分を先に確かめます。', days: '流し台は2〜3日、トイレは1日' },
  { k: 'floor', n: '床・壁', alt: '床を1枚ずつずらした図。一番上の仕上げの板は実線、その下の下地の板と支える木は点線で描かれている。',
    labs: [L('仕上げの板', '', pos(22, 15.5)), L('下地の板', 'h', pos(82, 60, 0, 69, 65)), L('支える木', 'h', pos(50, 78.5, 0, 87, 89.5))],
    when: '歩くと床が沈む。床の傷が目立つ。壁紙がはがれてきた。', can: ['床の重ね張り・張りかえ', '壁紙の張りかえ', '壁の穴の補修'], see: '部屋の広さ、床の傾き、沈む場所、壁紙のはがれ', open: '床板の下で支える木、壁紙の裏の板の傷み',
    first: '沈む床に新しい板を重ねても、下の木が弱っていれば、また沈むことがあります。重ねてよい床かどうかを、先に見ます。', days: '6畳の床は1〜2日、壁紙は1日' },
  { k: 'handrail', n: '手すり・_段差', alt: '',
    labs: [L('手すり', '', pos(51, 40.2)), L('補強の板', 'u', pos(13, 57, 9.4)), L('柱', 'h', pos(78.3, 14, 0, 78.3, 63))],
    when: '立ち上がるときにつかまりたい。部屋の入口でつまずく。', can: ['廊下・トイレ・玄関の手すり', '部屋の入口の段差の解消'], see: '使う人に合う高さ、段差の高さ、道具で探した柱の位置', open: '柱の傷み、道具で探せない壁の中の様子',
    first: '手すりは、壁の裏の柱にねじで止めます。柱の位置は、見積もりのときに、壁の表から道具で探します。柱がない所に付けるときは、補強の板の金額も見積書に入れます。', days: '手すり1本、段差1か所なら半日' },
];
const cuts = `<div class="cuts" role="img" aria-label="壁を上から切った図。壁の裏の柱は点線で描かれている。柱がある所ではねじが柱に届き、柱がない所では壁の表に補強の板を足している。"><div><b>柱がある所</b>${img('rail-cut-1')}<span>ねじが柱に届く</span></div><div><b>柱がない所</b>${img('rail-cut-2')}<span>ねじが柱に届かない</span><span>補強の板</span></div></div>`;
const place = (o) => { const n = plain(o.n); return `
<section class="place" id="${o.k}"><div class="in"><div class="hd"><h2 id="${o.k}-h">${w(o.n)}</h2><h3 class="when">こんなときに</h3><p>${o.when}</p></div>
<fieldset class="look" aria-labelledby="${o.k}-h"><input class="shut" type="radio" name="${o.k}" id="${o.k}-shut" checked><input class="open" type="radio" name="${o.k}" id="${o.k}-open">
<div class="fig" ${o.alt ? `role="img" aria-label="${o.alt}"` : 'aria-hidden="true"'}>${peel(o.k)}<div class="labs" aria-hidden="true">${o.labs.join('')}</div></div>
<div class="pick2"><label class="l-shut" for="${o.k}-shut"><b>見て分かる所</b><span>${o.see}</span></label><label class="l-open" for="${o.k}-open"><b>開けて分かる所</b><span>${o.open}</span></label></div>${o.k === 'handrail' ? cuts : ''}</fieldset>
<div class="bd"><div><h3>先に話すこと</h3><p>${o.first}</p></div><div><h3>頼めること</h3><ul>${o.can.map((c) => `<li>${c}</li>`).join('')}</ul></div><div><h3>工事の日数（見本）</h3><p>${o.days}</p></div>${o.k === 'handrail' ? '<p class="note">手すり1本の工事も受けています。</p>' : ''}
<div class="act"><a class="btn" href="contact.html?place=${o.k}"><span>${n}のことを<wbr>相談する</span></a><a class="link" href="price.html#${o.k}">${n}の料金の目安</a></div></div></div></section>`; };
const service = page('service', `
<section class="top leafy"><div class="in"><h1>${h('できる_ことと、/開けて_分かる_こと。')}</h1><p class="lead">家の4つの場所に分けて紹介します。図の点線は、表からは見えない所です。</p>
<nav class="jump" aria-label="ページ内のリンク">${PL.map((o) => `<a href="#${o.k}"><i class="s-${o.k}"></i><span>${w(o.n)}</span></a>`).join('')}</nav></div></section>
${PL.map(place).join('')}
<section class="sec no"><div class="in split"><h2>${w('受けて_いない_工事')}</h2><p>屋根・外壁、増築、耐震の工事、柱や壁を抜く間取りの変更、夜間の水もれの修理は受けていません。相談の内容がこれに当たるときは、早めにお伝えします。</p></div></section>${call}`);

/* ---- 料金 ---- */
const yen = (n) => n.toLocaleString('ja-JP'), PR = [
  ['bath', [['お風呂の_入れ替え', 900000, 150000, '柱、土台、排水の管'], ['洗面台の_取りかえ', 150000, 40000, '水の管、床板']]],
  ['kitchen', [['流し台の_入れ替え_（同じ場所）', 800000, 120000, '水と排水の管、壁の下地'], ['トイレの_取りかえ_（床の_張りかえ_込み）', 200000, 50000, '床板、排水の管']]],
  ['floor', [['床の_張りかえ_（6畳）', 120000, 60000, '床を支える木'], ['壁紙の_張りかえ_（6畳）', 60000, 30000, '壁紙の裏の板']], '今の床をはがさない「重ね張り」は、重ねてよい床かどうかを見てから、見積もりを出します。'],
  ['handrail', [['手すり_（1本）', 20000, 15000, '柱の傷み、壁の下地'], ['段差の_解消_（1か所）', 30000, 10000, '床の下地']], '手すりの金額は、柱のある所に付ける場合です。補強の板が要るときは、見積もりの段階で「決まっている金額」に足します。']];
const job = ([n, a, b, see]) => `<div class="job"><h4>${w(n)}</h4><dl><div><dt>決まっている金額</dt><dd class="m">${yen(a)}円</dd></div><div class="opn"><dt>開けてから決まる金額</dt><dd class="m">0〜${yen(b)}円</dd></div><div><dt>合計</dt><dd class="m">${yen(a)}〜<wbr>${yen(a + b)}円</dd></div><div class="see"><dt>開けて見る所</dt><dd>${see}</dd></div></dl><div class="gauge" aria-hidden="true"><i style="width:${(a / (a + b) * 100).toFixed(1)}%"></i></div></div>`;
const est = t('est').replace('class="paper est"', 'class="est"').replace(/合計<span class="tag">見本の金額<\/span>/, '合計（見本）').replace('900,000〜1,050', '900,000〜<wbr>1,050').replace('お風呂の入れ替え（見本の金額・税込）', w('お風呂の_入れ替え_（見本の_金額・_税込）'));
const price = page('price', `
<section class="top ptop leafy"><div class="in"><div><h1>${h('いくら_かかり、/どこまで_増えるか。')}</h1><p class="lead">料金を2つに分けました。「開けてから決まる金額」は、直す所がなければ0円です。</p><p class="warn">金額はすべて見本です。実際の相場や見積もりには使えません。</p></div>${img('corner', 'corner')}</div></section>
<section class="sec"><div class="in"><h2>${w('工事ごとの_目安')}</h2><p class="lead">見本の金額・税込。材料、工事、片づけ、石綿（アスベスト）の調査を含みます。石綿が見つからなかった場合の金額です。調査の費用は、工事を頼まれなければいただきません。</p>
${PR.map(([k, js, under], i) => `<div class="grp" id="${k}"><div class="gh">${peel(k)}<h3>${w(PL[i].n)}</h3></div><div>${js.map(job).join('')}${under ? `<p class="under">${under}</p>` : ''}<a class="link" href="contact.html?place=${k}">${plain(PL[i].n)}のことを相談する</a></div></div>`).join('')}</div></section>
<section class="sec est-sec" id="example"><div class="in"><h2>${h('見積書は、/こう分けて_書きます。')}</h2>${est}</div></section>
<section class="sec"><div class="in split"><h2>${h('契約の_あとで/金額が_変わる、/3つの_とき。')}</h2><div>${t('changes')}</div></div>
<div class="in split"><h2>${w('目安に_含まない_もの')}</h2><p>家具の移動や預かり、車を停める場所の料金、石綿があったときに必要な作業は含みません。見積もりの段階で要ると分かったものは、契約の前に、見積書へ別の行で書きます。</p></div></section>
<section class="sec flow"><div class="in faq-in"><h2>${h('お金の_ことで、/よくある_質問')}</h2>${t('faq')}</div></section>${call}`);

/* ---- 会社案内 ---- */
const RULES = [['見られ_なかった_所も書く', 'たとえば「床下は、入口がないため見ていません」のように、確かめていない所とその理由も見積書に書きます。'], ['見つけたら、_手を止める', '直す所が見つかったら、写真と金額を見せます。直すかどうか、どこまで直すかは、工事を頼んだ人に決めてもらいます。'], ['閉じる前に、_写真を渡す', '壁や床を閉じると、中は見えなくなります。直した所の写真を撮り、工事のあとにまとめて渡します。'], ['話す人を_変えない', '家を見に行った人が、見積もりの説明と、工事中の連絡もします。同じ話を何度もしなくて済みます。']];
const HL = [['お風呂・_洗面', 30.9, 52.7], ['台所・_トイレ', 55.9, 52.7], ['床・壁', 30.9, 78.2], ['手すり・_段差', 55.9, 78.2], ['屋根', 42, 25], ['外壁', 13, 47], ['増築', 86, 76]];
const company = page('company', `
<section class="top leafy"><div class="in"><h1>${h('分から_ない_まま、/進め_ません。')}</h1><p class="lead">家には、開けるまで見えない所があります。見えたものを一緒に見て、どうするかを決めてもらいます。</p></div></section>
<section class="name"><div class="peel" aria-hidden="true">${img('handrail-in')}<i class="face leafy"></i>${img('flap', 'flap')}</div><div class="in"><h2>${h('カベノウチは、/「壁の内」。')}</h2><p>仕上がると見えなくなる、壁や床の内側。そこをきちんと説明する店でいたいと考えて、この名前にしました。</p></div></section>
<section class="sec" id="rules"><div class="in split"><h2>${w('仕事の_決めごと')}</h2><ol class="nl">${RULES.map(([a, b], i) => `<li><h3>${w(a)}</h3><p>${b}</p>${i === 1 ? steps('mini') : ''}</li>`).join('')}</ol></div></section>
<section class="sec scope"><div class="in split"><div><h2>${h('家の中の、/4つの_場所だけを/受けて_います。')}</h2></div><div>
<div class="house look-house" role="img" aria-label="家の図。家の中の4つの場所は太い線で囲まれ、屋根、外壁、増築は囲みの外に灰色で描かれている。">${img('scope-house')}<div class="labs" aria-hidden="true">${HL.map(([n, x, y], i) => L(w(n), i < 4 ? '' : 'g', `--x:${x}%;--y:${y}%`)).join('')}</div></div>
<div class="range"><div><h3>受ける工事</h3><ul>${PL.map((o) => `<li>${plain(o.n)}</li>`).join('')}</ul></div><div><h3>受けない工事</h3><ul>${['屋根・外壁', '増築', '耐震の工事', '柱や壁を抜く間取りの変更', '夜間の水もれの修理'].map((x) => `<li>${x}</li>`).join('')}</ul></div>
<p>受けない工事は、相談の時点でお伝えします。電気・ガス・水道など、法律で資格や登録が要る作業は、それを持つ専門の業者に頼みます。</p><a class="link" href="service.html">4つの場所の工事を見る</a></div></div></div></section>
<section class="sec"><div class="in split"><h2>${w('会社の_情報')}</h2>${t('info')}</div></section>${call}`);

/* ---- お問い合わせ・404 ---- */
let c = t('contact').replace(/<p class="lead">工事の名前が分からなくても大丈夫です。/, '<p class="lead">').replace('class="top"', 'class="top leafy"').replace('この内容で相談する', '<span>この内容で<wbr>相談する</span>').replace('sec gray', 'sec').replace('このフォームは<wbr>', 'この<wbr>フォームは<wbr>');
for (const k of ['bath', 'kitchen', 'floor', 'handrail']) c = c.replace(new RegExp(`(id="place-${k}">[^<]*)`), `$1${peel(k, 0)}`);
const contact = page('contact', c, { bar: false, end: '<script src="../../../contact.js"></script>' });
const lost = page('404', `<section class="top lost leafy"><div class="in"><div><h1>${h('ページが/見つかり_ません')}</h1><p class="lead">アドレスが変わったか、入力がちがうかもしれません。下から選び直してください。</p>
<div class="exits"><a class="btn" href="index.html">トップへ戻る</a><a class="btn2" href="service.html">サービスを見る</a><a class="btn2" href="price.html">料金の目安を見る</a></div></div>${img('corner', 'corner')}</div></section>`);
for (const [n, s] of Object.entries({ index, service, price, company, contact, 404: lost })) fs.writeFileSync(new URL(`../html/${n}.html`, import.meta.url), s);
