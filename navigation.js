// メニューの文字とリンクは、画像を読み込めない環境でも使えるように各ページに置く。
;(() => {
  const menu = document.getElementById('menu')
  if (!menu) return
  const icons = {
    '#top': `
      <path d="M6 14v12c0 1 .8 1.6 2 1.6h16c1 0 2-.5 2-1.8V14L16 6Z" fill="#fffdf5" stroke="#292d43" stroke-width="2"/>
      <path d="M20 9V5h4v7" fill="#f9947e" stroke="#292d43" stroke-width="1.85"/>
      <path d="M2.8 14 14 4.6q2-1.6 4 0L29 14q1.5 1.6-.2 3t-3-.2L16 8.7 6 17c-2.3 2.2-5.4-1-3.2-3Z" fill="#7da6ff" stroke="#292d43" stroke-width="1.95"/>
      <path d="M12 27v-6a4 4 0 0 1 8 0v6Z" fill="#eda45e" stroke="#292d43" stroke-width="1.9"/>
      <circle cx="17.8" cy="22.8" r="0.95" fill="#292d43"/>`,
    '#games': `
      <path d="M7 9V6.2h5v2.5m8 .1V6.2h5v3.2" fill="#b6cdfb" stroke="#292d43" stroke-width="1.8"/>
      <path d="M7.9 8.8c-3.6 0-5 4.6-6 12.3-.8 6.5 4.2 8.3 10-.9H20c5 8.3 11 7.9 10 .4-1.2-7.5-2.4-11.8-6.4-11.8Z" fill="#6595f6" stroke="#292d43" stroke-width="2.1"/>
      <path d="M6.4 14.7h6.2m-3.1-3.1v6.2" fill="none" stroke="#fffdf5" stroke-width="2.25"/>
      <circle cx="20" cy="16.1" r="1.7" fill="#fffdf5"/>
      <circle cx="24" cy="13.1" r="1.7" fill="#ffe078"/>`,
    '#apps': `
      <path d="M5 24V8q0-2 2-2h18q2 0 2 2v16" fill="#8ccfc8" stroke="#292d43" stroke-width="2"/>
      <path d="M2 22.5h28q0 4-4 4H6q-4 0-4-4Z" fill="#ddf4f1" stroke="#292d43" stroke-width="2"/>
      <path d="M13.5 22.5h5" fill="none" stroke="#292d43" stroke-width="2"/>
      <g transform="translate(16 14.4) scale(.52) rotate(-6)">
        <path d="M-7 4Q-7 2-3-1Q0-5 3-1Q7 2 7 4Q7 7 2 6Q0 5-3 6Q-7 7-7 4Z" fill="#fffdf5"/>
        <circle cx="-8" cy="-2" r="2" fill="#fffdf5"/>
        <circle cx="-3.3" cy="-6" r="2.15" fill="#fffdf5"/>
        <circle cx="3" cy="-6" r="2.15" fill="#fffdf5"/>
        <circle cx="8" cy="-2" r="2" fill="#fffdf5"/>
      </g>`,
    '#music': `
      <path d="M4.7 17C3 1 28 1 27.2 17" fill="none" stroke="#292d43" stroke-width="5.3"/>
      <path d="M4.7 17C3 1 28 1 27.2 17" fill="none" stroke="#beade6" stroke-width="1.7"/>
      <path d="M3 18q0-3 3-3h1.4q2 0 2 2v8q0 2-2 2H6a3 3 0 0 1-3-3ZM29 18q0-3-3-3h-1.5q-2 0-2 2v8q0 2 2 2H26a3 3 0 0 0 3-3Z" fill="#b6a5e2" stroke="#292d43" stroke-width="2"/>
      <path d="M17 21v-8l3 2.4" fill="none" stroke="#8873cc" stroke-width="2.3"/>
      <circle cx="15.1" cy="21.4" r="2.75" fill="#8873cc"/>`,
    '#media': `
      <path d="M6 12 6.8 4q.2-1.7 1.9-.6L15 9M26 12l-.8-8q-.2-1.7-1.9-.6L17 9" fill="#fca18a" stroke="#292d43" stroke-width="2"/>
      <path d="M3 15q0-6 6-6h14q6 0 6 6v6q0 6-6 6H9q-6 0-6-6Z" fill="#f57b72" stroke="#292d43" stroke-width="2"/>
      <path d="M13 13.7q0-.9.9-.4l7 4.1q.9.6 0 1.2l-7 4.1q-.9.5-.9-.4Z" fill="#fffdf5"/>`,
    '/blog/': `
      <path d="M6 25V7q0-3 3-3h16v23H9q-3 0-3-2Z" fill="#f9c778" stroke="#292d43" stroke-width="2"/>
      <path d="M10 5v16" fill="none" stroke="#cc7a40" stroke-width="1.6"/>
      <path d="M26 22H9q-3.1 0-3.1 2.8T9 27.6h17q-1.4-3 0-5.6Z" fill="#fffdf5" stroke="#292d43" stroke-width="1.9"/>
      <path d="M16 22v7.5l2.6-2.2 2.5 2.2V22" fill="#f47f77" stroke="#292d43" stroke-width="1.55"/>
      <path d="M14 10h7m-7 4h5" fill="none" stroke="#292d43" stroke-width="1.65"/>`,
    '#about': `
      <g transform="translate(16 17) scale(0.421) rotate(-6)">
        <path d="M-29-5Q-29-15-27-26Q-26-30-22-27L-11-18Q-1-21 11-18L23-27Q27-30 28-25L29-5C37 14 20 24-1 24C-23 24-37 12-29-5Z" fill="#fffdf5"/>
        <path d="M-30-2Q-28-18-27-25Q-26-30-22-27L-11-18Q-4-20 4-19C0-13-4-9-5-6C-9 1-20 3-31 7ZM8-19L11-18 23-27Q27-30 28-25L29-6Q32 1 31 5Q13 1 8-19Z" fill="#eda45e"/>
        <path d="M-16-15l4-1q1 7-4 10q2-4 0-9m6-2 4-1q0 6-4 9q2-4 0-8m36 8 2 4-6 1z" fill="#ce713a"/>
        <path d="M-24-10l1-11 7 6m32-1 8-5 1 10" fill="#fa947c"/>
        <path d="M-29-5Q-29-15-27-26Q-26-30-22-27L-11-18Q-1-21 11-18L23-27Q27-30 28-25L29-5C37 14 20 24-1 24C-23 24-37 12-29-5Z" fill="none" stroke="#292d43" stroke-width="4.3"/>
        <path d="M-12 3v3M10 3v3" fill="none" stroke="#292d43" stroke-width="5.1"/>
        <g transform="translate(-1 0)">
          <path d="M-3 8q3-1 6 0l-3 3z" fill="#292d43" stroke="#292d43" stroke-width="1.1"/>
          <path d="M0 10q-2 6-6 2m6-2q2 6 6 2" fill="none" stroke="#292d43" stroke-width="3"/>
        </g>
        <path d="M-24 6l-12-2m13 7-11 3M22 6l13-2m-13 7 12 3" fill="none" stroke="#292d43" stroke-width="3.5"/>
      </g>`,
    '/support.html': `
      <path d="M3 9q0-2 2-2h22q2 0 2 2v15q0 2-2 2H5q-2 0-2-2Z" fill="#ffcfbb" stroke="#292d43" stroke-width="2.05"/>
      <path d="M4 24l9-9m6 0 9 9" fill="none" stroke="#c7826b" stroke-width="1.55"/>
      <path d="M3.4 9 14 17q2 1.4 4 0l10.6-8Q29 7 27 7H5q-2 0-1.6 2Z" fill="#fffdf5" stroke="#292d43" stroke-width="1.9"/>
      <path d="M16 20.5c-8-4.2-4-9-0-5.3 4-3.7 8 1 0 5.3Z" fill="#f77f77" stroke="#292d43" stroke-width="1.45"/>`
  }
  for (const link of menu.querySelectorAll('a')) {
    const name = link.hash || (link.pathname === '/' ? '#top' : link.pathname)
    if (!icons[name]) continue
    // 共通のスタイルが届かなくても、アイコンが画面いっぱいに広がらないようにする。
    link.insertAdjacentHTML('afterbegin', `<svg width="27" height="27" aria-hidden="true" viewBox="0 0 32 32">${icons[name]}</svg>`)
  }
  document.querySelector('.bar').insertAdjacentHTML('beforeend', `<button type="button" class="menu-toggle" aria-controls="menu" aria-expanded="false">
        <span>メニュー</span>
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
      </button>`)
  const menuButton = document.querySelector('.menu-toggle')
  // スマホ用のメニュー。メニューの外を押したときや Esc でも閉じる。
  function showMenu(open) {
    menuButton.setAttribute('aria-expanded', String(open))
    menuButton.querySelector('span').textContent = open ? '閉じる' : 'メニュー'
  }

  menuButton.addEventListener('click', () => showMenu(menuButton.getAttribute('aria-expanded') !== 'true'))
  document.addEventListener('click', event => {
    if (menuButton.getAttribute('aria-expanded') === 'true' && !event.target.closest('.menu-toggle')) showMenu(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      showMenu(false)
      menuButton.focus()
    }
  })
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.sidebar')) showMenu(false)
  })
})()
