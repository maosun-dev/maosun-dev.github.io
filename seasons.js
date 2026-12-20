// ホームの写真。写真を自分で選んだときは、その一枚で止める。
;(() => {
  const panel = document.querySelector('.cover')
  const walk = panel.querySelector('.walk')
  const scenes = panel.querySelector('.season-photos')
  const pictures = Array.from(scenes.querySelectorAll('picture'))
  const nav = panel.querySelector('.season-nav')
  const picks = Array.from(nav.querySelectorAll('[data-season]'))
  const toggle = nav.querySelector('.season-toggle')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let current = 0
  let timer
  let playing = !reduced.matches
  let contact = null

  function schedule() {
    clearTimeout(timer)
    if (playing && !panel.hidden && !document.hidden && !contact) {
      timer = setTimeout(() => turn(current + 1), 6000)
    }
  }
  function setPlaying(value) {
    playing = value
    const title = value ? 'スライドショーを一時停止' : 'スライドショーを再生'
    toggle.setAttribute('aria-label', title)
    toggle.title = title
    toggle.classList.toggle('paused', !value)
    scenes.setAttribute('aria-live', value ? 'off' : 'polite')
    schedule()
  }
  function turn(index, manual = false) {
    if (manual) setPlaying(false)
    current = (index + pictures.length) % pictures.length
    pictures.forEach((picture, i) => {
      picture.setAttribute('aria-hidden', String(i !== current))
      if (i === current) picks[i].setAttribute('aria-current', 'true')
      else picks[i].removeAttribute('aria-current')
    })
    schedule()
  }
  picks.forEach((button, i) => button.addEventListener('click', () => turn(i, true)))
  toggle.addEventListener('click', () => setPlaying(!playing))
  // 横に払ったすぐ後でも、操作ボタンの最初のタップを受け取る。
  let tap = null
  nav.addEventListener('touchstart', event => {
    const point = event.touches[0]
    tap = event.touches.length === 1 ? { x: point.clientX, y: point.clientY, id: point.identifier } : null
  }, { passive: true })
  nav.addEventListener('touchcancel', () => { tap = null })
  nav.addEventListener('touchend', event => {
    const point = event.changedTouches[0]
    const button = event.target.closest('button')
    if (tap && button && event.cancelable && tap.id === point.identifier &&
        Math.hypot(point.clientX - tap.x, point.clientY - tap.y) <= 12) {
      event.preventDefault()
      button.click()
    }
    tap = null
  }, { passive: false })
  nav.addEventListener('keydown', event => {
    if (!['ArrowRight','ArrowLeft','Home','End'].includes(event.key)) return
    event.preventDefault()
    if (event.key === 'Home') turn(0, true)
    else if (event.key === 'End') turn(pictures.length - 1, true)
    else turn(current + (event.key === 'ArrowRight' ? 1 : -1), true)
    picks[current].focus({ preventScroll: true })
  })
  walk.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || nav.contains(event.target)) return
    walk.setPointerCapture(event.pointerId)
    contact = {x:event.clientX, y:event.clientY, id:event.pointerId}
    schedule()
  })
  walk.addEventListener('pointerup', event => {
    if (event.pointerId !== contact?.id) return
    const dx = event.clientX - contact.x
    const dy = event.clientY - contact.y
    contact = null
    if (Math.abs(dx) >= 42 && Math.abs(dx) > 1.5 * Math.abs(dy)) turn(current + (dx < 0 ? 1 : -1), true)
    else schedule()
  })
  walk.addEventListener('lostpointercapture', event => {
    if (event.pointerId !== contact?.id) return
    contact = null
    schedule()
  })
  reduced.addEventListener('change', () => { if (reduced.matches) setPlaying(false) })
  document.addEventListener('visibilitychange', schedule)
  window.addEventListener('hashchange', schedule)
  window.addEventListener('pageshow', schedule)
  setPlaying(playing)
})()
