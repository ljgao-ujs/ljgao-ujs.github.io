const pageIsEnglish = document.documentElement.lang === 'en';
const uiText = (zh, en) => pageIsEnglish ? en : zh;
const paperList = document.querySelector('#paper-list');
const paperCount = document.querySelector('#paper-count');
function renderPublications(filter = 'all') {
  const papers = window.publications.filter(paper => filter === 'all' || paper.category === filter);
  paperList.replaceChildren(...papers.map(paper => {
    const article = document.createElement('article');
    article.className = 'paper';
    const year = document.createElement('span');
    year.className = 'paper-year';
    year.textContent = paper.year;
    const body = document.createElement('div');
    const meta = document.createElement('p');
    meta.className = 'paper-meta';
    const venue = document.createElement('span');
    venue.textContent = paper.venue;
    const type = document.createElement('small');
    type.textContent = paper.type;
    meta.append(venue, type);
    const title = document.createElement('h3');
    title.textContent = paper.title;
    const role = document.createElement('p');
    role.className = 'paper-role';
    role.lang = 'en';
    paper.authors.forEach((author, index) => {
      if (index) role.append(document.createTextNode(', '));
      const name = document.createElement(author.name === 'Lijian Gao' ? 'strong' : 'span');
      name.textContent = author.name;
      role.append(name);
      if (author.corresponding && author.name === 'Lijian Gao') {
        const marker = document.createElement('sup');
        marker.textContent = '*';
        marker.title = uiText('通讯作者', 'Corresponding author');
        marker.setAttribute('aria-label', uiText('通讯作者', 'Corresponding author'));
        role.append(marker);
      }
    });
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = uiText('论文摘要', 'Abstract');
    const abstract = document.createElement('p');
    abstract.className = 'paper-abstract';
    abstract.lang = 'en';
    abstract.textContent = paper.abstract;
    details.append(summary, abstract);
    const search = document.createElement('a');
    search.className = 'paper-link';
    search.href = `https://scholar.google.com/scholar?q=${encodeURIComponent(paper.title)}`;
    search.textContent = uiText('学术检索', 'Google Scholar');
    search.target = '_blank';
    search.rel = 'noopener noreferrer';
    search.setAttribute('aria-label', `${uiText('学术检索：', 'Google Scholar: ')}${paper.title}`);
    const actions = document.createElement('div');
    actions.className = 'paper-actions';
    actions.append(search);
    if (paper.codeUrl) {
      const code = document.createElement('a');
      code.className = 'paper-link paper-code';
      code.href = paper.codeUrl;
      code.textContent = uiText('源代码', 'Source code');
      code.target = '_blank';
      code.rel = 'noopener noreferrer';
      code.setAttribute('aria-label', `${uiText('源代码：', 'Source code: ')}${paper.title}`);
      actions.append(code);
    }
    body.append(meta, title, role, details);
    article.append(year, body, actions);
    return article;
  }));
  paperCount.textContent = uiText(`${papers.length} 篇论文`, `${papers.length} ${papers.length === 1 ? 'publication' : 'publications'}`);
}
renderPublications();
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.filter').forEach(item => {
    item.classList.toggle('active', item === button);
    item.setAttribute('aria-pressed', String(item === button));
  });
  renderPublications(button.dataset.filter);
}));

const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
let savedTheme;
try { savedTheme = localStorage.getItem('academic-theme'); } catch {}
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
function setTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-label', theme === 'dark' ? uiText('切换浅色模式', 'Switch to light mode') : uiText('切换深色模式', 'Switch to dark mode'));
  themeButton.title = themeButton.getAttribute('aria-label');
}
setTheme(savedTheme || (systemTheme.matches ? 'dark' : 'light'));
themeButton.addEventListener('click', () => {
  savedTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(savedTheme);
  try { localStorage.setItem('academic-theme', savedTheme); } catch {}
});
systemTheme.addEventListener('change', event => { if (!savedTheme) setTheme(event.matches ? 'dark' : 'light'); });

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', uiText('展开导航', 'Open navigation'));
  navigation.classList.remove('open');
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? uiText('收起导航', 'Close navigation') : uiText('展开导航', 'Open navigation'));
  navigation.classList.toggle('open', open);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
const navLinks = navigation.querySelectorAll('a');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) navLinks.forEach(link => {
      if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }), { rootMargin: '-12% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
}

// 确定性的概念声波，不表示实际实验数据。
const waveform = document.querySelector('#waveform');
for (let i = 0; i < 69; i++) {
  const bar = document.createElement('i');
  const envelope = Math.exp(-Math.pow((i - 34) / 21, 2));
  const amplitude = (0.3 + 0.7 * Math.abs(Math.sin(i * 1.73))) * envelope;
  bar.style.setProperty('--height', `${12 + amplitude * 220}px`);
  bar.style.setProperty('--delay', `${i * -0.035}s`);
  waveform.append(bar);
}
document.querySelector('#copyright-year').textContent = new Date().getFullYear();

// Preserve the current section when switching languages.
const languageLink = document.querySelector('.language-switch');
function updateLanguageLink() {
  if (languageLink) languageLink.href = `${pageIsEnglish ? 'index.html' : 'en.html'}${window.location.hash}`;
}
updateLanguageLink();
window.addEventListener('hashchange', updateLanguageLink);
