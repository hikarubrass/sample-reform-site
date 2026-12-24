// 全ページ共通: スマホのメニューの開け閉め。
// 動かないときは、html に js が付かないので、メニューは開いたまま並ぶ（style.css）。
(() => {
  'use strict';
  document.documentElement.classList.add('js');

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
  });
})();
