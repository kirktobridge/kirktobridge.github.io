const root = document.documentElement;
const links = [...document.querySelectorAll('nav a')];
const crt = document.getElementById('crt');

function show(hash) {
  const link = links.find((a) => a.hash === hash) ?? links[0];
  for (const a of links) {
    const on = a === link;
    if (on) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
    document.querySelector(a.hash).classList.toggle('active', on);
  }
  document.getElementById('status').textContent = link.dataset.status;
  root.classList.toggle('alert', link.hash === '#liars-dice');
}

for (const a of links) {
  a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); // switch panels without jumping the page
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    show(a.hash);
  });
}
addEventListener('popstate', () => show(location.hash));
show(location.hash);

function labelCrt() {
  crt.textContent = root.classList.contains('crt') ? 'CRT on' : 'CRT off';
}
crt.addEventListener('click', () => {
  const on = root.classList.toggle('crt');
  try { localStorage.setItem('crt', on ? 'on' : 'off'); } catch {}
  labelCrt();
});
labelCrt();

// Live "updated" dates. On any failure the dates in the HTML stay.
fetch('https://api.github.com/users/kirktobridge/repos?per_page=100')
  .then((r) => (r.ok ? r.json() : []))
  .then((repos) => {
    for (const repo of repos) {
      const cell = document.querySelector(`[data-repo="${repo.name}"]`);
      if (cell && repo.pushed_at) cell.textContent = repo.pushed_at.slice(0, 10).replaceAll('-', '.');
    }
  })
  .catch(() => {});
