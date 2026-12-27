// お問い合わせの見本のフォーム。
// 入力した内容は、このページの中だけで使う。通信・保存・アドレスへの書き込みはしない。
// 画面に出すときは textContent を使い、HTML として読ませない。
(() => {
  'use strict';

  const MAX_DETAIL = 1000;
  const MAX_NAME = 50;
  const MAX_MAIL = 254;
  const MAIL =
    /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;
  const SAMPLE = {
    place: 'floor',
    detail: '廊下の真ん中を歩くと、床が沈みます。直したほうがよいか知りたいです。',
    house: '一戸建て',
    name: '見本 花子',
    mail: 'hanako@example.com',
  };

  const $ = (id) => document.getElementById(id);
  const page = $('ask');
  const form = $('form');
  const told = $('told');
  const detail = $('detail');
  const nameBox = $('name');
  const mail = $('mail');
  const places = [...form.querySelectorAll('#q-place input')];
  const houses = [...form.querySelectorAll('#q-house input')];

  const textOf = (box) => box.value.trim(); // 全角の空白も取りのぞかれる
  const lengthOf = (text) => [...text].length; // 絵文字なども1字と数える
  const labelOf = (input) => input.parentElement.textContent.trim();

  /* ---- 確かめる項目。check は、直してほしいときだけ言葉を返す ---- */
  const FIELDS = [
    {
      box: $('q-place'),
      inputs: places,
      check: () =>
        places.some((p) => p.checked)
          ? ''
          : '困っている場所を1つ以上選んでください。迷ったら「その他・分からない」で大丈夫です。',
    },
    {
      box: $('q-detail'),
      inputs: [detail],
      check: () => {
        const count = lengthOf(textOf(detail));
        if (!count) return 'どうなっているかを書いてください。「床が沈む」のように短くても大丈夫です。';
        if (count > MAX_DETAIL) return `1,000字までで書いてください。今は${count.toLocaleString('ja-JP')}字です。`;
        return '';
      },
    },
    {
      box: $('q-name'),
      inputs: [nameBox],
      check: () => {
        const count = lengthOf(textOf(nameBox));
        if (!count) return 'お名前を入れてください。例）見本 花子';
        return count > MAX_NAME ? 'お名前は50字までで入れてください。' : '';
      },
    },
    {
      box: $('q-mail'),
      inputs: [mail],
      check: () => {
        const text = textOf(mail);
        if (!text) return 'メールアドレスを入れてください。例）hanako@example.com';
        return text.length <= MAX_MAIL && MAIL.test(text)
          ? ''
          : 'メールアドレスの形を確かめてください。例）hanako@example.com';
      },
    },
  ];

  /* ---- まちがいの言葉を出す・消す ---- */
  // 読み上げでは「補足 → まちがいの言葉」の順に読む。場所の欄は、全体（fieldset）につなげる
  const describe = (field, on) => {
    const target = field.inputs.length > 1 ? field.box : field.inputs[0];
    const id = field.box.id;
    target.setAttribute('aria-describedby', on ? `${id}-help ${id}-error` : `${id}-help`);
  };

  const showError = (field, text) => {
    clearError(field);
    const p = document.createElement('p');
    p.className = 'msg';
    p.id = `${field.box.id}-error`;
    p.textContent = text;
    $(`${field.box.id}-help`).after(p);
    field.box.classList.add('bad');
    field.inputs.forEach((input) => input.setAttribute('aria-invalid', 'true'));
    describe(field, true);
  };

  const clearError = (field) => {
    $(`${field.box.id}-error`)?.remove();
    field.box.classList.remove('bad');
    field.inputs.forEach((input) => input.removeAttribute('aria-invalid'));
    describe(field, false);
  };

  // まとめ。今まちがいが出ている欄だけを並べる
  const summary = $('summary');
  const drawSummary = () => {
    const wrong = FIELDS.filter((field) => field.box.classList.contains('bad'));
    summary.hidden = !wrong.length;
    summary.querySelector('h2').innerHTML = wrong.length
      ? `<span class="nb">確かめて</span><span class="nb">ほしい所が</span><span class="nb">${wrong.length}つ</span><span class="nb">あります</span>`
      : '';
    summary.querySelector('ul').replaceChildren(
      ...wrong.map((field) => {
        const link = document.createElement('a');
        link.href = `#${field.inputs[0].id}`;
        link.textContent = $(`${field.box.id}-error`).textContent;
        link.addEventListener('click', (event) => {
          event.preventDefault();
          field.box.scrollIntoView();
          field.inputs[0].focus({ preventScroll: true });
        });
        const li = document.createElement('li');
        li.append(link);
        return li;
      }),
    );
  };

  // 直した欄の言葉は、その欄を離れたときに消す。
  // マウスや指で押している間は待つ。先に消すと画面がずれて、押したかったボタンに当たらない
  let pressing = false;
  const clearFixed = () => {
    if (pressing) return;
    const fixed = FIELDS.filter(
      (field) =>
        field.box.classList.contains('bad') && !field.box.contains(document.activeElement) && !field.check(),
    );
    if (!fixed.length) return;
    fixed.forEach(clearError);
    drawSummary();
  };
  const release = () => {
    setTimeout(() => {
      pressing = false;
      clearFixed();
    });
  };
  document.addEventListener('pointerdown', () => { pressing = true; }, true);
  document.addEventListener('pointerup', release, true);
  document.addEventListener('pointercancel', release, true);
  form.addEventListener('focusout', () => setTimeout(clearFixed));

  /* ---- 送信のボタン。外へは送らず、完了の表示に入れ替える ---- */
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    FIELDS.forEach((field) => {
      const text = field.check();
      if (text) showError(field, text);
      else clearError(field);
    });
    drawSummary();
    if (!summary.hidden) {
      summary.focus();
      return;
    }
    showDone();
  });

  const showDone = () => {
    const done = $('done').content.cloneNode(true).firstElementChild;
    const house = houses.find((h) => h.checked);
    const values = {
      place: places.filter((p) => p.checked).map(labelOf).join('、'),
      detail: textOf(detail),
      house: house ? labelOf(house) : '選んでいません',
      name: textOf(nameBox),
      mail: textOf(mail),
    };
    for (const [key, value] of Object.entries(values)) {
      done.querySelector(`[data-value="${key}"]`).textContent = value;
    }
    done.querySelector('button').addEventListener('click', () => {
      done.remove();
      page.hidden = false;
      moveTo(page.querySelector('h1'));
    });
    form.reset();
    told.textContent = '';
    page.hidden = true;
    page.after(done);
    moveTo(done.querySelector('h1'));
  };

  const moveTo = (heading) => {
    window.scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  };

  /* ---- 見本の内容を入れる。空いている欄だけ ---- */
  $('try').addEventListener('click', () => {
    let filled = false;
    const fill = (empty, put) => {
      if (!empty) return;
      put();
      filled = true;
    };
    fill(!places.some((p) => p.checked), () => { $(`place-${SAMPLE.place}`).checked = true; });
    fill(!textOf(detail), () => { detail.value = SAMPLE.detail; });
    fill(!houses.some((h) => h.checked), () => { houses.find((h) => labelOf(h) === SAMPLE.house).checked = true; });
    fill(!textOf(nameBox), () => { nameBox.value = SAMPLE.name; });
    fill(!textOf(mail), () => { mail.value = SAMPLE.mail; });
    if (filled) told.textContent = '空いている欄に、見本の内容を入れました。';
    clearFixed();
  });

  /* ---- 前のページで選んだ場所。決まった4つの値だけを受けつける ---- */
  const asked = new URLSearchParams(location.search).get('place');
  if (['bath', 'kitchen', 'floor', 'handrail'].includes(asked)) {
    const input = $(`place-${asked}`);
    input.checked = true;
    told.textContent = `「${labelOf(input)}」を選んであります。変えることもできます。`;
  }

  /* ---- ここまで動いたら、フォームを使えるようにする ---- */
  $('noscript').hidden = true;
  $('try').disabled = false;
  $('send').disabled = false;
})();
