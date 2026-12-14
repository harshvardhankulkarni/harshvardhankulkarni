const theme = document.querySelector('#theme');
const scheme = window.matchMedia('(prefers-color-scheme: dark)');

function applyTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', String(dark));
}

let savedTheme;
try {
  savedTheme = localStorage.getItem('portfolio-theme');
} catch { /* Respect browsers with storage disabled. */ }
applyTheme(savedTheme ? savedTheme === 'dark' : scheme.matches);
scheme.onchange = () => { if (!savedTheme) applyTheme(scheme.matches); };
theme.hidden = false;
theme.onclick = () => {
  const dark = !document.documentElement.classList.contains('dark');
  applyTheme(dark);
  savedTheme = dark ? 'dark' : 'light';
  try {
    localStorage.setItem('portfolio-theme', savedTheme);
  } catch { /* Switching still works for this page. */ }
};

const filters = document.querySelector('.filters');
if (filters) {
  const projects = document.querySelectorAll('[data-area]');
  const statusLine = document.querySelector('#filter-status');
  filters.hidden = false;
  for (const button of filters.children) {
    button.onclick = () => {
      let count = 0;
      for (const option of filters.children) {
        option.setAttribute('aria-pressed', String(option === button));
      }
      for (const project of projects) {
        project.hidden = button !== filters.firstElementChild && project.dataset.area !== button.textContent;
        if (!project.hidden) count++;
      }
      statusLine.textContent = count === 1 ? '1 project shown' : count + ' projects shown';
    };
  }
}
