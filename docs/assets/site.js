const root = document.documentElement
const theme = document.querySelector('#theme')
const system = matchMedia('(prefers-color-scheme: dark)')
function setTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light'
  theme.setAttribute('aria-pressed', String(dark))
}
let choice
try { choice = localStorage.getItem('lynvo-theme') } catch {}
setTheme(choice ? choice === 'dark' : system.matches)
system.onchange = () => { if (!choice) setTheme(system.matches) }
theme.onclick = () => {
  setTheme(root.dataset.theme !== 'dark')
  choice = root.dataset.theme
  try { localStorage.setItem('lynvo-theme', choice) } catch {}
}

const privacy = document.querySelector('#privacy')
const language = document.querySelector('#language')
const translations = Array.from(document.querySelectorAll('[data-pt]'), el => ({
  el,
  key: el.tagName === 'META' ? 'content' : 'textContent',
  en: el.tagName === 'META' ? el.content : el.textContent,
  amount: el.hasAttribute('data-value')
}))
const policies = document.querySelectorAll('a[href*="lynvo-privacy/"]')
const playButtons = document.querySelectorAll('.actions button:disabled')
const labels = {
  en: { hide: 'Hide amounts', show: 'Show amounts', theme: 'Dark theme',
    language: 'Language', play: 'Get it on Google Play (link not yet available)' },
  'pt-BR': { hide: 'Ocultar valores', show: 'Mostrar valores', theme: 'Tema escuro',
    language: 'Idioma', play: 'Baixar no Google Play (link ainda indisponível)' }
}

function render() {
  const pt = language.value === 'pt-BR'
  const copy = labels[language.value]
  const masked = root.classList.contains('private')
  root.lang = language.value
  for (const { el, key, en, amount } of translations) {
    el[key] = masked && amount ? '••••' : (pt ? el.dataset.pt : en)
  }
  language.setAttribute('aria-label', copy.language)
  theme.setAttribute('aria-label', copy.theme)
  for (const button of playButtons) {
    button.title = copy.play
    button.setAttribute('aria-label', copy.play)
  }
  for (const link of policies) {
    link.href = 'https://matheusdepaula.github.io/lynvo-privacy/' + (pt ? 'pt-br.html' : '')
  }
  document.querySelectorAll('[data-graph]').forEach(el => el.hidden = masked)
  document.querySelector('.masked').hidden = !masked
  privacy.querySelector('span').textContent = masked ? copy.show : copy.hide
}

let savedLanguage
try { savedLanguage = localStorage.getItem('lynvo-language') } catch {}
const preferred = navigator.languages?.[0] || navigator.language || 'en'
language.value = ['en', 'pt-BR'].includes(savedLanguage)
  ? savedLanguage : (/^pt(-|$)/i.test(preferred) ? 'pt-BR' : 'en')
render()
language.onchange = () => {
  render()
  try { localStorage.setItem('lynvo-language', language.value) } catch {}
}
privacy.onclick = () => {
  root.classList.toggle('private')
  render()
}

const menu = document.querySelector('#menu')
const nav = document.querySelector('#nav')
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('open', open)
}
menu.onclick = () => showMenu(!nav.classList.contains('open'))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false)
    menu.focus()
  }
})
for (const event of ['click', 'focusin']) {
  document.addEventListener(event, e => {
    if (!menu.contains(e.target) && (event === 'click' || !nav.contains(e.target))) showMenu(false)
  })
}
