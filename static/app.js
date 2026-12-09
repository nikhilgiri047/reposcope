const $ = (s) => document.querySelector(s);
const state = { data: null, theme: localStorage.getItem('theme') || 'dark' };
document.documentElement.dataset.theme = state.theme;
$('#themeToggle').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = state.theme;
  localStorage.setItem('theme', state.theme);
});
document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
  t.classList.add('active');
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.getElementById('panel-' + t.dataset.tab).classList.add('active');
}));

async function api(path, body) {
  const res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return res.json();
}

$('#loadDemo').addEventListener('click', async () => {
  const r = await fetch('/api/demo').then(x => x.json());
  // build a log text from commits? Instead analyze commits directly via /api/analyze with commits
  state.commits = r.commits;
  $('#logInput').value = '(demo loaded)';
  analyzeCommits(r.commits);
});

$('#uploadBtn').addEventListener('click', () => $('#fileInput').click());
$('#fileInput').addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => { $('#logInput').value = reader.result; };
  reader.readAsText(f);
});
$('#analyzeBtn').addEventListener('click', () => {
  const text = $('#logInput').value;
  if (text === '(demo loaded)') { analyzeCommits(state.commits); return; }
  analyzeLog(text);
});

async function analyzeLog(text) {
  const r = await api('/api/analyze', { log: text });
  if (r.error) { alert(r.error); return; }
  state.data = r;
  state.commits = null;
  renderAll(r);
}

async function analyzeCommits(commits) {
  const r = await api('/api/analyze', { commits });
  if (r.error) { alert(r.error); return; }
  state.data = r;
  renderAll(r);
  populateAuthors(r.authors);
}

function renderAll(d) {
  renderSummary(d.summary);
  renderBusFactor(d.summary.busFactor, d.files.length);
  renderHotspots(d.hotspots);
  renderCoupling(d.coupling);
  renderAuthors(d.authors);
  renderAge(d.ageBuckets);
  populateAuthors(d.authors);
}

function renderSummary(s) {
  $('#summary').innerHTML = `
    <div class="stat"><div class="label">Commits</div><div class="value">${s.commits}</div></div>
    <div class="stat"><div class="label">Authors</div><div class="value">${s.authors}</div></div>
    <div class="stat"><div class="label">Files</div><div class="value">${s.files}</div></div>
    <div class="stat"><div class="label">Bus factor</div><div class="value">${s.busFactor}</div></div>
    <div class="stat"><div class="label">Insertions</div><div class="value">${s.insertions}</div></div>
    <div class="stat"><div class="label">Deletions</div><div class="value">${s.deletions}</div></div>
  `;
}

function renderBusFactor(bf, totalFiles) {
  $('#busFactor').innerHTML = `Bus factor: <strong>${bf}</strong><br>
    <span class="muted">Smallest set of contributors whose removal orphans ≥50% of files (${totalFiles} files total).</span>`;
}

function renderHotspots(items) {
  const list = $('#hotspotList');
  list.innerHTML = items.map((h, i) => `
    <div class="list-item">
      <div class="head"><span>#${i + 1} ${escapeHtml(h.path)}</span><span>${h.churn} churn</span></div>
      <div>${h.commits} commits · ${h.authors} authors · +${h.insertions}/-${h.deletions}</div>
    </div>
  `).join('');
}

function renderCoupling(items) {
  const list = $('#couplingList');
  list.innerHTML = items.map(c => `
    <div class="list-item">
      <div class="head"><span>${escapeHtml(c.a)}</span><span>${c.count} co-changes</span></div>
      <div>↔ ${escapeHtml(c.b)}</div>
    </div>
  `).join('') || '<div class="muted">no coupling detected</div>';
}

function renderAuthors(items) {
  const list = $('#authorList');
  list.innerHTML = items.map(a => `
    <div class="list-item">
      <div class="head"><span>${escapeHtml(a.author)}</span><span>${a.commits} commits</span></div>
      <div>${a.files} files · +${a.insertions}/-${a.deletions}</div>
    </div>
  `).join('');
}

function renderAge(buckets) {
  const list = $('#ageResult');
  list.innerHTML = `
    <div class="list-item"><div class="head"><span>Fresh (≤30d)</span><span>${buckets.fresh}</span></div></div>
    <div class="list-item"><div class="head"><span>Recent (≤180d)</span><span>${buckets.recent}</span></div></div>
    <div class="list-item"><div class="head"><span>Stale (≤365d)</span><span>${buckets.stale}</span></div></div>
    <div class="list-item"><div class="head"><span>Ancient (>365d)</span><span>${buckets.ancient}</span></div></div>
  `;
}

function populateAuthors(authors) {
  const sel = $('#authorSelect');
  sel.innerHTML = authors.map(a => `<option value="${escapeAttr(a.author)}">${escapeHtml(a.author)}</option>`).join('');
}

$('#runImpact').addEventListener('click', async () => {
  if (!state.data) { alert('Analyze first'); return; }
  const author = $('#authorSelect').value;
  // need commits; re-parse from log if available
  const text = $('#logInput').value;
  let body = {};
  if (text && text !== '(demo loaded)') body = { log: text, author };
  else if (state.commits) body = { commits: state.commits, author };
  else { alert('No commits available'); return; }
  const r = await api('/api/impact', body);
  if (r.error) { $('#impactResult').textContent = r.error; return; }
  $('#impactResult').innerHTML = `
    Author: ${escapeHtml(r.author)}<br>
    Orphaned files if removed: ${r.orphanedFiles.length}<br>
    At-risk files (≤2 authors): ${r.atRiskFiles.length}<br>
    Bus factor: ${r.originalBusFactor} → ${r.newBusFactor}<br>
    ${r.orphanedFiles.length ? '<br>Orphaned:<br>' + r.orphanedFiles.map(f => escapeHtml(f)).join('<br>') : ''}
  `;
});

function escapeHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function escapeAttr(s) { return String(s).replace(/"/g, '&quot;'); }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#logInput').value = ''; });
