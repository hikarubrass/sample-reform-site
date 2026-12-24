// 全ページ共通: スマホのメニュー、帯の「工夫した点」、固定バーの「相談する」。
// 動かないときは、html に js が付かないので、メニューは開いたまま並ぶ（style.css）。
// 帯と固定バーのリンクは、動かないときもふつうのリンクとして使える。
(() => {
  'use strict';
  document.documentElement.classList.add('js');

  // 帯の「工夫した点」: 行き先の折りたたみを開く。自分で開くブラウザもあるが、開かないものに合わせる
  const openMade = () => {
    const made = document.getElementById('made');
    if (!made) return;
    const details = made.closest('details');
    document.querySelector('.band a').addEventListener('click', () => { details.open = true; });
    const openByHash = () => {
      if (location.hash !== '#made' || details.open) return;
      details.open = true;
      made.scrollIntoView();
    };
    window.addEventListener('hashchange', openByHash);
    openByHash();
  };

  // 固定バーの「相談する」: サービスと料金では、画面の中央にある場所をお問い合わせへ引き継ぐ
  const followPlace = () => {
    const link = document.querySelector('.bar a[href="contact.html"]');
    const places = ['bath', 'kitchen', 'floor', 'handrail'].map((id) => document.getElementById(id));
    if (!link || places.includes(null)) return;
    const inCenter = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) inCenter.add(target.id);
          else inCenter.delete(target.id);
        });
        const [place] = inCenter;
        link.href = place ? `contact.html?place=${place}` : 'contact.html';
      },
      { rootMargin: '-50% 0px' }, // 画面の真ん中の横線だけを見る
    );
    places.forEach((place) => observer.observe(place));
  };

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.menu');
    const nav = document.getElementById('nav');
    const setOpen = (open) => {
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? '閉じる' : 'メニュー';
    };
    const isOpen = () => button.getAttribute('aria-expanded') === 'true';

    button.addEventListener('click', () => setOpen(!isOpen()));

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !isOpen()) return;
      setOpen(false);
      button.focus();
    });

    // メニューの外へ進んだら閉じる。開いたままだと、進んだ先が隠れて見えない
    const closeIfOutside = (event) => {
      if (isOpen() && !nav.contains(event.target) && event.target !== button) setOpen(false);
    };
    document.addEventListener('focusin', closeIfOutside);
    document.addEventListener('click', closeIfOutside);

    openMade();
    followPlace();
  });
})();
