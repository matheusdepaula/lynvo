const root = document.documentElement;
const theme = document.querySelector('#theme');
const language = document.querySelector('#language');
const privacy = document.querySelector('#privacy');
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const system = matchMedia('(prefers-color-scheme: dark)');
const translations = Array.from(document.querySelectorAll('[data-pt]'), el => ({
  el,
  key: el.tagName === 'META' ? 'content' : 'textContent',
  en: el.tagName === 'META' ? el.content : el.textContent,
  amount: el.hasAttribute('data-value')
}));
const labels = {
  en: {
    hide: 'Hide amounts', show: 'Show amounts', theme: 'Dark theme', language: 'Language',
    openMenu: 'Open menu', closeMenu: 'Close menu', navigation: 'Main navigation',
    dashboard: 'Dashboard demo with sample data', forecast: 'Monthly forecast demo with sample data',
    bills: 'Bills demo with sample data', budget: 'Budget demo with sample data',
    months: 'Forecast month', help: 'Support and privacy', ratio: 'of income'
  },
  'pt-BR': {
    hide: 'Ocultar valores', show: 'Mostrar valores', theme: 'Tema escuro', language: 'Idioma',
    openMenu: 'Abrir menu', closeMenu: 'Fechar menu', navigation: 'Navegação principal',
    dashboard: 'Demonstração do Dashboard com dados fictícios', forecast: 'Demonstração da projeção mensal com dados fictícios',
    bills: 'Demonstração de Contas com dados fictícios', budget: 'Demonstração de Orçamento com dados fictícios',
    months: 'Mês da projeção', help: 'Suporte e privacidade', ratio: 'da renda'
  },
  es: {
    hide: 'Ocultar importes', show: 'Mostrar importes', theme: 'Tema oscuro', language: 'Idioma',
    openMenu: 'Abrir menú', closeMenu: 'Cerrar menú', navigation: 'Navegación principal',
    dashboard: 'Demostración del Dashboard con datos ficticios', forecast: 'Demostración de la proyección mensual con datos ficticios',
    bills: 'Demostración de Cuentas con datos ficticios', budget: 'Demostración de Presupuesto con datos ficticios',
    months: 'Mes de la proyección', help: 'Soporte y privacidad', ratio: 'de los ingresos'
  }
};
const sampleMonths = [
  { income: 8450, committed: 4169.50 },
  { income: 8450, committed: 5600 },
  { income: 8450, committed: 5190 },
  { income: 8450, committed: 4750 },
  { income: 8450, committed: 4600 },
  { income: 8450, committed: 4050 }
];
let selectedMonth = 0;
let masked = false;
let savedLanguage;
let chosenTheme;
try {
  savedLanguage = localStorage.getItem('lynvo-language');
  chosenTheme = localStorage.getItem('lynvo-theme');
} catch { /* The site works when storage is unavailable. */ }
if (!['light', 'dark'].includes(chosenTheme)) chosenTheme = null;
if (!['en', 'pt-BR', 'es'].includes(savedLanguage)) savedLanguage = null;
const browserLanguage = () => {
  const preferred = navigator.languages?.[0] || navigator.language || 'en';
  if (/^pt(-|$)/i.test(preferred)) return 'pt-BR';
  if (/^es(-|$)/i.test(preferred)) return 'es';
  return 'en';
};
language.value = savedLanguage || browserLanguage();
function save(key, value) { try { localStorage.setItem(key, value); } catch {} }
function setTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? '#10141c' : '#1565C0';
}
setTheme(chosenTheme ? chosenTheme === 'dark' : system.matches);
system.addEventListener('change', () => { if (!chosenTheme) setTheme(system.matches); });
theme.addEventListener('click', () => {
  setTheme(root.dataset.theme !== 'dark');
  chosenTheme = root.dataset.theme;
  save('lynvo-theme', chosenTheme);
});
function renderForecast() {
  const locale = language.value;
  const copy = labels[locale];
  // Spanish and English demos use the same USD examples; Portuguese uses BRL examples.
  const numberLocale = locale === 'es' ? 'es-US' : locale;
  const money = new Intl.NumberFormat(numberLocale, { style: 'currency', currency: locale === 'pt-BR' ? 'BRL' : 'USD' });
  const percent = new Intl.NumberFormat(numberLocale, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const monthName = index => {
    const name = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, index + 5, 1)));
    return name.charAt(0).toUpperCase() + name.slice(1);
  };
  const sample = sampleMonths[selectedMonth];
  document.querySelector('[data-current-month]').textContent = monthName(selectedMonth);
  document.querySelector('[data-forecast="committed"]').textContent = masked ? '••••' : money.format(sample.committed);
  document.querySelector('[data-forecast="margin"]').textContent = masked ? '••••' : money.format(sample.income - sample.committed);
  document.querySelector('[data-forecast="ratio"]').textContent = `${percent.format(sample.committed / sample.income)} ${copy.ratio}`;
  document.querySelectorAll('[data-month]').forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === selectedMonth));
    button.setAttribute('aria-label', monthName(i));
  });
  document.querySelectorAll('.bars > div').forEach((bar, i) => bar.classList.toggle('selected', i === selectedMonth));
  const rows = sampleMonths.map((sample, i) => {
    const row = document.createElement('tr');
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = monthName(i);
    row.append(heading);
    for (const value of [`${money.format(sample.committed)} · ${percent.format(sample.committed / sample.income)}`, money.format(sample.income - sample.committed)]) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    }
    return row;
  });
  document.querySelector('#forecast-table').replaceChildren(...rows);
}
function render() {
  const locale = language.value;
  const copy = labels[locale];
  root.lang = locale;
  root.classList.toggle('private', masked);
  for (const { el, key, en, amount } of translations) {
    const translated = locale === 'pt-BR' ? el.dataset.pt : locale === 'es' ? el.dataset.es : en;
    el[key] = masked && amount ? '••••' : translated;
  }
  language.setAttribute('aria-label', copy.language);
  theme.setAttribute('aria-label', copy.theme);
  theme.title = copy.theme;
  nav.setAttribute('aria-label', copy.navigation);
  menu.setAttribute('aria-label', menu.getAttribute('aria-expanded') === 'true' ? copy.closeMenu : copy.openMenu);
  for (const id of ['dashboard', 'forecast', 'bills', 'budget']) document.querySelector(`#${id}-preview`).setAttribute('aria-label', copy[id]);
  document.querySelector('.month-picker').setAttribute('aria-label', copy.months);
  document.querySelector('.help').setAttribute('aria-label', copy.help);
  const socialLocales = { en: 'en_US', 'pt-BR': 'pt_BR', es: 'es_ES' };
  document.querySelector('meta[property="og:locale"]').content = socialLocales[locale];
  const alternatives = Object.values(socialLocales).filter(value => value !== socialLocales[locale]);
  document.querySelectorAll('meta[property="og:locale:alternate"]').forEach((meta, i) => { meta.content = alternatives[i]; });
  // Keep existing policy pages and match the language selected on the landing page.
  document.querySelectorAll('a[href*="lynvo-privacy/"]').forEach(link => {
    link.href = locale === 'pt-BR' ? link.dataset.ptHref : locale === 'es' ? link.dataset.esHref
      : 'https://matheusdepaula.github.io/lynvo-privacy/index.html';
  });
  document.querySelectorAll('[data-graph]').forEach(el => { el.hidden = masked; });
  privacy.setAttribute('aria-pressed', String(masked));
  privacy.querySelector('span').textContent = masked ? copy.show : copy.hide;
  renderForecast();
}
render();
language.addEventListener('change', () => {
  savedLanguage = language.value;
  save('lynvo-language', savedLanguage);
  render();
});
window.addEventListener('languagechange', () => {
  if (!savedLanguage) { language.value = browserLanguage(); render(); }
});
privacy.addEventListener('click', () => { masked = !masked; render(); });
document.querySelectorAll('[data-month]').forEach(button => {
  button.addEventListener('click', () => { selectedMonth = Number(button.dataset.month); renderForecast(); });
});
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? labels[language.value].closeMenu : labels[language.value].openMenu);
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => showMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) { showMenu(false); menu.focus(); }
});
nav.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  showMenu(false);
  const target = document.querySelector(link.getAttribute('href'));
  if (target) { target.tabIndex = -1; requestAnimationFrame(() => target.focus({ preventScroll: true })); }
});
for (const event of ['click', 'focusin']) {
  document.addEventListener(event, e => {
    if (!menu.contains(e.target) && !nav.contains(e.target)) showMenu(false);
  });
}
matchMedia('(min-width: 981px)').addEventListener('change', () => showMenu(false));
