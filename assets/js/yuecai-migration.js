/* Read the same generated, published-only content as the existing portfolio. */
(() => {
  const source = window.SITE_CONTENT?.collections?.works;
  if (!Array.isArray(source)) return;
  const works = source.filter(w => w && w.status === 'published' &&
    typeof w.id === 'string' && /^[a-z0-9-]+$/i.test(w.id) &&
    typeof w.title === 'string' && w.title.trim());
  const archive = document.getElementById('migration-published');
  const featured = document.getElementById('migration-featured');
  const section = document.getElementById('real-cut-projects');
  if (!archive || !featured || !section) return;
  function link(w) {
    const row = document.createElement('li');
    const a = document.createElement('a');
    a.href = 'work.html?id=' + encodeURIComponent(w.id);
    a.textContent = w.title;
    row.append(a); return row;
  }
  archive.replaceChildren(...works.map(link));
  archive.hidden = !works.length;
  const choices = ['crz6smt', 'hlr5bek', 'oc8dwu8'].map(id => works.find(w => w.id === id)).filter(Boolean);
  featured.replaceChildren(...choices.map(link));
  section.hidden = !choices.length;
})();
