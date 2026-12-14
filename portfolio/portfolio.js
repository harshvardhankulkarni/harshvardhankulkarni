const theme = document.querySelector('#theme');
const scheme = window.matchMedia('(prefers-color-scheme: dark)');

function applyTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', String(dark));
}

applyTheme(scheme.matches);
scheme.onchange = () => applyTheme(scheme.matches);
theme.hidden = false;
theme.onclick = () => applyTheme(!document.documentElement.classList.contains('dark'));

const filters = document.querySelector('.filters');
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
