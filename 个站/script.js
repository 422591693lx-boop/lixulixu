const navToggle = document.getElementById('nav-toggle')
const nav = document.getElementById('site-nav')
const audio = document.getElementById('bg-audio')
const audioPlayBtn = document.getElementById('audio-play')
const audioMuteBtn = document.getElementById('audio-mute')
const yearEl = document.getElementById('year')
const themeToggle = document.getElementById('theme-toggle')
const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

yearEl.textContent = new Date().getFullYear()

navToggle.addEventListener('click', () => {
  const expanded = navToggle.getAttribute('aria-expanded') === 'true'
  navToggle.setAttribute('aria-expanded', String(!expanded))
  nav.setAttribute('aria-expanded', String(!expanded))
})

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const id = link.getAttribute('href').slice(1)
    const target = document.getElementById(id)
    if (target) {
      e.preventDefault()
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' })
      navToggle.setAttribute('aria-expanded', 'false')
      nav.setAttribute('aria-expanded', 'false')
    }
  })
})

audio.volume = 0.6
const savedMuted = localStorage.getItem('audioMuted')
const savedPaused = localStorage.getItem('audioPaused')
audio.muted = savedMuted === null ? true : savedMuted === 'true'
if (savedPaused === 'true') {
  audio.pause()
} else {
  audio.play().catch(() => {})
}

const syncButtons = () => {
  audioPlayBtn.textContent = audio.paused ? '播放音乐' : '暂停音乐'
  audioPlayBtn.setAttribute('aria-pressed', audio.paused ? 'false' : 'true')
  audioMuteBtn.textContent = audio.muted ? '取消静音' : '静音'
  audioMuteBtn.setAttribute('aria-pressed', String(!audio.muted))
}
syncButtons()

audioPlayBtn.addEventListener('click', () => {
  if (audio.paused) {
    audio.play().then(() => {
      syncButtons()
      localStorage.setItem('audioPaused', 'false')
    }).catch(() => {})
  } else {
    audio.pause()
    syncButtons()
    localStorage.setItem('audioPaused', 'true')
  }
})

audioMuteBtn.addEventListener('click', () => {
  const willUnmute = audio.muted
  audio.muted = !audio.muted
  if (willUnmute && audio.paused) {
    audio.play().catch(() => {})
  }
  syncButtons()
  localStorage.setItem('audioMuted', String(audio.muted))
})

audio.addEventListener('ended', () => {
  syncButtons()
  localStorage.setItem('audioPaused', 'true')
})

document.addEventListener('visibilitychange', () => {
  if (document.hidden && !audio.paused) {
    audio.pause()
    syncButtons()
    localStorage.setItem('audioPaused', 'true')
  }
})

document.addEventListener('click', (e) => {
  const expanded = navToggle.getAttribute('aria-expanded') === 'true'
  if (!expanded) return
  if (!nav.contains(e.target) && e.target !== navToggle) {
    navToggle.setAttribute('aria-expanded', 'false')
    nav.setAttribute('aria-expanded', 'false')
  }
})

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    navToggle.setAttribute('aria-expanded', 'false')
    nav.setAttribute('aria-expanded', 'false')
  }
})

const applyTheme = (mode) => {
  const isDark = mode === 'dark'
  document.documentElement.classList.toggle('dark', isDark)
  themeToggle.setAttribute('aria-pressed', String(isDark))
  themeToggle.textContent = isDark ? '☀️' : '🌓'
}

const savedTheme = localStorage.getItem('theme')
if (savedTheme) {
  applyTheme(savedTheme)
} else {
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  applyTheme(prefersDark ? 'dark' : 'light')
}

themeToggle.addEventListener('click', () => {
  const nowDark = !document.documentElement.classList.contains('dark')
  const mode = nowDark ? 'dark' : 'light'
  applyTheme(mode)
  localStorage.setItem('theme', mode)
})