const works = document.querySelectorAll('.work')
const dialog = document.querySelector('dialog')
const main = document.querySelector('main')
const content = document.querySelector('.content')
const music = document.querySelector('#music')
const tracks = music.querySelectorAll('.tracks li')
const query = document.querySelector('#query')
const album = document.querySelector('#album')
const result = document.querySelector('#result')
const noResults = music.querySelector('.no-results')
const pageTitle = document.title

// 全角・半角や大文字・小文字、平仮名・片仮名の違いは区別しない。
function normalize(value) {
  return value.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,
    char => String.fromCharCode(char.charCodeAt(0) - 96))
}

function filterTracks() {
  const words = normalize(query.value.trim()).split(/\s+/)
  let total = 0
  for (const row of tracks) {
    const title = row.querySelector('b').textContent
    const release = row.querySelector('.album').textContent
    const text = normalize(title + ' ' + release)
    row.hidden = (album.value && release !== album.value) || !words.every(word => text.includes(word))
    if (!row.hidden) total++
  }
  result.textContent = total === tracks.length ? '全' + total + '曲' : total + '曲 / 全' + tracks.length + '曲'
  noResults.hidden = total !== 0
}

function resetTracks() {
  query.value = ''
  album.value = ''
  filterTracks()
}

query.addEventListener('input', filterTracks)
album.addEventListener('change', filterTracks)
noResults.querySelector('button').addEventListener('click', () => {
  resetTracks()
  query.focus()
})

// ホームには四季の写真と入口だけを出す。各作品は従来のリンクからも開ける。
const pages = Array.from(document.querySelectorAll('.category, .about'))
const cover = main.querySelector('.cover')
function selectPage() {
  const section = location.hash
  if (section === '#main' && content.dataset.page) return
  const page = pages.find(item => '#' + item.id === section)
  const active = page ? section : '#top'
  const listening = page === music
  document.title = page ? page.querySelector('h2').textContent + '｜' + pageTitle : pageTitle
  content.classList.toggle('home', !page)
  content.dataset.page = active.slice(1)
  for (const item of document.querySelectorAll('#menu a')) {
    if (item.getAttribute('href') === active) item.setAttribute('aria-current', 'page')
    else item.removeAttribute('aria-current')
  }
  cover.hidden = Boolean(page)
  for (const item of pages) item.hidden = item !== page
  main.querySelector('.blog-entry').hidden = active !== '#about'
  music.querySelector('.find').hidden = !listening
  if (listening) filterTracks()
  else resetTracks()
}

function navigate() {
  if (dialog.open) dialog.close()
  selectPage()
  main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

selectPage()
window.addEventListener('hashchange', navigate)
window.addEventListener('load', () => {
  if (pages.some(item => '#' + item.id === location.hash)) window.scrollTo(0, 0)
})
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault()
  main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
})
for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    if (link.dataset.album || link.dataset.song) {
      query.value = link.dataset.song || ''
      album.value = link.dataset.album || ''
      if (dialog.open) dialog.close()
    }
    if (link.hash === location.hash) {
      event.preventDefault()
      navigate()
    }
  })
}

// 詳細表示に対応していない環境では、説明とリンクを一覧の中に残す。
if (dialog.showModal) {
  const info = dialog.querySelector('.info')
  for (const work of works) {
    const link = work.querySelector('.open')
    const opener = document.createElement('button')
    opener.className = 'open'
    opener.textContent = link.textContent
    opener.setAttribute('aria-haspopup', 'dialog')
    link.replaceWith(opener)
    const detail = work.querySelector('.detail')
    detail.hidden = true
    opener.addEventListener('click', () => {
      info.replaceChildren(work.querySelector('.icon').cloneNode(), detail)
      dialog.setAttribute('aria-labelledby', detail.querySelector('h4').id)
      detail.hidden = false
      dialog.showModal()
      dialog.scrollTop = 0
      dialog.addEventListener('close', () => {
        detail.hidden = true
        work.append(detail)
      }, { once: true })
    })
  }
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })
}

// 音源を用意した場合だけ再生機能を有効にする。再生ボタンを押すまで音声は読み込まない。
const library = music.querySelector('.tracks').dataset.library
if (library) setupPlayer(library)

function setupPlayer(folder) {
  const player = document.querySelector('.player')
  const audio = player.querySelector('audio')
  const toggle = player.querySelector('.play')
  const seek = player.querySelector('input')
  const continuous = music.querySelector('.continuous')
  const previous = player.querySelector('.prev')
  const next = player.querySelector('.next')
  const artwork = player.querySelector('.player-art')
  const title = player.querySelector('.now strong')
  const subtitle = player.querySelector('.now span')
  const elapsed = player.querySelector('.elapsed')
  const length = player.querySelector('.length')
  let current = null
  let queue = []
  let startAt = 0

  document.querySelector('.download-caption').hidden = false
  continuous.hidden = false
  music.classList.add('playable')
  music.querySelector('.music-terms').hidden = false
  const copyButton = music.querySelector('.copy-credit')
  const credit = document.querySelector('#credit')
  const copyLabel = copyButton.querySelector('span')
  let resetLabel
  copyButton.addEventListener('click', async () => {
    clearTimeout(resetLabel)
    try {
      await navigator.clipboard.writeText(credit.textContent)
      copyLabel.textContent = 'コピーしました'
    } catch {
      // 自動コピーが許可されないブラウザでも、手動でコピーできるようにする。
      const range = document.createRange()
      range.selectNodeContents(credit)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      copyLabel.textContent = '選択部分をコピーしてください'
    }
    resetLabel = setTimeout(() => { copyLabel.textContent = 'クレジットをコピー' }, 3000)
  })

  function time(seconds) {
    const value = Math.floor(seconds)
    return Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0')
  }

  function updateTime() {
    if (!current) return
    const duration = audio.duration
    const position = audio.currentTime
    const ready = Number.isFinite(duration) && duration > 0
    seek.disabled = !ready
    elapsed.textContent = time(position)
    length.textContent = current.querySelector('.duration').textContent
    seek.max = ready ? duration : 1
    seek.value = position
    seek.setAttribute('aria-valuetext', time(position) + ' / ' + length.textContent)
    current.style.setProperty('--progress', (ready ? position / duration * 100 : 0) + '%')
  }

  function updateButton() {
    if (!current) return
    const playing = !audio.paused && !audio.ended
    const label = playing ? '一時停止' : '再生'
    current.classList.toggle('playing', playing)
    current.querySelector('.play').setAttribute('aria-label', title.textContent + 'を' + label)
    toggle.classList.toggle('playing', playing)
    toggle.setAttribute('aria-label', label)
  }

  function clearRow() {
    if (!current) return
    current.classList.remove('selected', 'playing')
    current.style.removeProperty('--progress')
    current.querySelector('.play').setAttribute('aria-label', title.textContent + 'を再生')
  }

  function reportError() {
    subtitle.textContent = '再生できません。もう一度お試しください。'
    updateButton()
  }

  function play(row, fraction) {
    if (!row) return
    if (current !== row || audio.error) {
      clearRow()
      current = row
      current.classList.add('selected')
      artwork.replaceChildren(row.querySelector('.sleeve').cloneNode(true))
      title.textContent = row.querySelector('b').textContent
      subtitle.textContent = row.querySelector('.album').textContent
      player.hidden = false
      document.body.classList.add('has-player')
      startAt = fraction ?? 0
      audio.src = folder + row.dataset.track + '.mp3'
      audio.load()
      updateTime()
    } else if (fraction !== undefined || audio.ended) {
      if (Number.isFinite(audio.duration)) audio.currentTime = (fraction ?? 0) * audio.duration
      else startAt = fraction ?? 0
    }
    previous.disabled = queue.indexOf(row) <= 0
    next.disabled = queue.indexOf(row) >= queue.length - 1
    audio.play().catch(error => {
      if (current === row && error.name !== 'AbortError') reportError()
    })
  }

  // 前後の曲と連続再生の順番は、再生を始めたときの一覧に合わせる。
  function start(row, fraction) {
    if (row === current && !audio.paused && fraction === undefined) {
      audio.pause()
      return
    }
    queue = Array.from(tracks).filter(item => !item.hidden)
    play(row, fraction)
  }

  for (const row of tracks) {
    const name = row.querySelector('b').textContent
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'play'
    button.setAttribute('aria-label', name + 'を再生')
    button.addEventListener('click', () => start(row))
    row.prepend(button)

    // 実際の曲を64区間に分けて測った音量を表示する。
    const bars = row.dataset.wave.split(',').map((v, i) => 'M' + (i * 4 + 2) + ' ' + (17 - v / 2) + 'v' + v).join('')
    const wave = document.createElement('button')
    wave.type = 'button'
    wave.className = 'wave'
    wave.tabIndex = -1
    wave.setAttribute('aria-label', name + 'の指定位置から再生')
    wave.innerHTML = '<svg viewBox="0 0 256 34" preserveAspectRatio="none" aria-hidden="true"><path d="' + bars + '"/><path class="filled" d="' + bars + '"/></svg>'
    wave.addEventListener('click', event => {
      const bounds = wave.getBoundingClientRect()
      const fraction = event.detail ? (event.clientX - bounds.left) / bounds.width : 0
      start(row, Math.min(0.999, Math.max(0, fraction)))
    })
    row.querySelector('.duration').before(wave)

    const download = document.createElement('a')
    download.className = 'download'
    download.href = folder + row.dataset.track + '.mp3'
    download.download = name + ' - maosun.mp3'
    download.setAttribute('aria-label', name + 'を無料ダウンロード（MP3）')
    download.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>無料<span>ダウンロード</span><span>DL</span>'
    row.append(download)
  }

  toggle.addEventListener('click', () => audio.paused ? play(current) : audio.pause())
  previous.addEventListener('click', () => play(queue[queue.indexOf(current) - 1]))
  next.addEventListener('click', () => play(queue[queue.indexOf(current) + 1]))
  seek.addEventListener('input', () => {
    audio.currentTime = seek.valueAsNumber
    updateTime()
  })
  player.querySelector('.dismiss').addEventListener('click', () => {
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
    clearRow()
    player.hidden = true
    document.body.classList.remove('has-player')
    const origin = current.querySelector('.play')
    if (origin.getClientRects().length) origin.focus({ preventScroll: true })
    else main.focus({ preventScroll: true })
    current = null
    queue = []
  })
  audio.addEventListener('loadedmetadata', () => {
    if (startAt && Number.isFinite(audio.duration)) audio.currentTime = audio.duration * startAt
    startAt = 0
    updateTime()
  })
  audio.addEventListener('timeupdate', updateTime)
  audio.addEventListener('play', updateButton)
  audio.addEventListener('pause', updateButton)
  audio.addEventListener('ended', () => {
    updateButton()
    if (continuous.querySelector('input').checked) play(queue[queue.indexOf(current) + 1])
  })
  audio.addEventListener('error', () => {
    if (current && audio.hasAttribute('src')) reportError()
  })
}
