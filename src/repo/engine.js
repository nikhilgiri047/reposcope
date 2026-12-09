// src/repo/engine.js
// Parse `git log --numstat` output and compute repository analytics:
// churn, hotspots, temporal coupling, bus factor, code age, author stats,
// and contributor-removal impact simulation. Pure functions, zero deps.

export function parseGitLog(text) {
  if (!text || typeof text !== 'string') return { error: 'empty input' };
  const commits = [];
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith('COMMIT|')) {
      if (current) commits.push(current);
      const parts = line.split('|');
      // COMMIT|hash|author|email|date|subject
      current = {
        hash: parts[1] || '',
        author: parts[2] || '',
        email: parts[3] || '',
        date: parts[4] || '',
        subject: parts.slice(5).join('|'),
        files: [],
      };
    } else if (current && line.trim() !== '') {
      const m = line.match(/^(\d+|-)\t(\d+|-)\t(.+)$/);
      if (m) {
        const ins = m[1] === '-' ? 0 : parseInt(m[1], 10);
        const del = m[2] === '-' ? 0 : parseInt(m[2], 10);
        current.files.push({ path: m[3].trim(), insertions: ins, deletions: del });
      }
    }
  }
  if (current) commits.push(current);
  if (commits.length === 0) return { error: 'no commits parsed; check format' };
  return { commits };
}

export function analyze(commits) {
  if (!commits || commits.length === 0) return { error: 'no commits' };
  const fileMap = new Map(); // path -> stats
  const authorMap = new Map();
  const fileAuthors = new Map();
  const fileCommits = new Map();
  const coChange = new Map(); // "a|b" -> count
  const now = Date.now();
  let totalIns = 0, totalDel = 0;

  for (const c of commits) {
    if (!authorMap.has(c.author)) authorMap.set(c.author, { author: c.author, email: c.email, commits: 0, files: new Set(), insertions: 0, deletions: 0 });
    const a = authorMap.get(c.author);
    a.commits++;
    const paths = c.files.map(f => f.path);
    // co-change pairs
    for (let i = 0; i < paths.length; i++) {
      for (let j = i + 1; j < paths.length; j++) {
        const key = [paths[i], paths[j]].sort().join('||');
        coChange.set(key, (coChange.get(key) || 0) + 1);
      }
    }
    for (const f of c.files) {
      if (!fileMap.has(f.path)) {
        fileMap.set(f.path, { path: f.path, commits: 0, insertions: 0, deletions: 0, authors: new Set(), lastDate: c.date, firstDate: c.date });
      }
      const fm = fileMap.get(f.path);
      fm.commits++;
      fm.insertions += f.insertions;
      fm.deletions += f.deletions;
      fm.authors.add(c.author);
      if (c.date > fm.lastDate) fm.lastDate = c.date;
      if (c.date < fm.firstDate) fm.firstDate = c.date;
      a.files.add(f.path);
      a.insertions += f.insertions;
      a.deletions += f.deletions;
      totalIns += f.insertions;
      totalDel += f.deletions;
    }
  }

  const files = [...fileMap.values()].map(fm => ({
    path: fm.path,
    commits: fm.commits,
    insertions: fm.insertions,
    deletions: fm.deletions,
    churn: fm.insertions + fm.deletions,
    authors: fm.authors.size,
    authorList: [...fm.authors],
    lastDate: fm.lastDate,
    firstDate: fm.firstDate,
    ageDays: fm.lastDate ? Math.round((now - new Date(fm.lastDate).getTime()) / 86400000) : 0,
  }));

  const authors = [...authorMap.values()].map(a => ({
    author: a.author,
    email: a.email,
    commits: a.commits,
    files: a.files.size,
    insertions: a.insertions,
    deletions: a.deletions,
  })).sort((x, y) => y.commits - x.commits);

  // hotspots: by churn desc
  const hotspots = files.slice().sort((a, b) => b.churn - a.churn).slice(0, 20);

  // temporal coupling top pairs
  const coupling = [...coChange.entries()]
    .map(([key, count]) => {
      const [a, b] = key.split('||');
      return { a, b, count };
    })
    .sort((x, y) => y.count - x.count)
    .slice(0, 20);

  // bus factor: smallest set of authors whose removal orphans >50% of files
  const busFactor = computeBusFactor(files);

  // code age buckets
  const ageBuckets = { fresh: 0, recent: 0, stale: 0, ancient: 0 };
  for (const f of files) {
    if (f.ageDays <= 30) ageBuckets.fresh++;
    else if (f.ageDays <= 180) ageBuckets.recent++;
    else if (f.ageDays <= 365) ageBuckets.stale++;
    else ageBuckets.ancient++;
  }

  // commit timeline (by date)
  const timeline = commits.map(c => ({ date: c.date, author: c.author, files: c.files.length }));

  return {
    summary: {
      commits: commits.length,
      authors: authors.length,
      files: files.length,
      insertions: totalIns,
      deletions: totalDel,
      busFactor,
    },
    files,
    authors,
    hotspots,
    coupling,
    ageBuckets,
    timeline,
    busFactorDetail: busFactorDetail(files),
  };
}

function busFactorDetail(files) {
  // for each file, list authors
  return files.map(f => ({ path: f.path, authors: f.authorList, busFactor: f.authors }));
}

function computeBusFactor(files) {
  // smallest set of authors whose removal leaves >50% of files with zero remaining authors
  const allAuthors = new Set();
  for (const f of files) for (const a of f.authorList) allAuthors.add(a);
  const authorList = [...allAuthors];
  const totalFiles = files.length;
  const threshold = Math.ceil(totalFiles * 0.5);
  // greedy: try removing each author, pick the one that orphans most files not already orphaned
  let removed = new Set();
  let orphaned = 0;
  const orphanedFiles = new Set();
  let steps = 0;
  while (orphaned < threshold && removed.size < authorList.length) {
    // find best author to remove
    let best = null, bestGain = -1;
    for (const a of authorList) {
      if (removed.has(a)) continue;
      // gain = new files orphaned
      let gain = 0;
      for (const f of files) {
        if (orphanedFiles.has(f.path)) continue;
        const remaining = f.authorList.filter(x => x !== a && !removed.has(x));
        if (remaining.length === 0) gain++;
      }
      if (gain > bestGain) { bestGain = gain; best = a; }
    }
    if (!best || bestGain <= 0) break;
    removed.add(best);
    steps++;
    // update orphaned
    for (const f of files) {
      if (orphanedFiles.has(f.path)) continue;
      const remaining = f.authorList.filter(x => !removed.has(x));
      if (remaining.length === 0) { orphanedFiles.add(f.path); orphaned++; }
    }
  }
  return steps === 0 ? authorList.length : steps;
}

export function contributorImpact(commits, authorToRemove) {
  const result = analyze(commits);
  const files = result.files;
  const orphaned = files.filter(f => f.authorList.length === 1 && f.authorList[0] === authorToRemove);
  const atRisk = files.filter(f => f.authorList.includes(authorToRemove) && f.authorList.length <= 2);
  // recompute bus factor without that author
  const filteredFiles = files.map(f => ({
    ...f,
    authorList: f.authorList.filter(a => a !== authorToRemove),
    authors: f.authorList.filter(a => a !== authorToRemove).length,
  }));
  const newBusFactor = computeBusFactor(filteredFiles);
  return {
    author: authorToRemove,
    orphanedFiles: orphaned.map(f => f.path),
    atRiskFiles: atRisk.map(f => f.path),
    originalBusFactor: result.summary.busFactor,
    newBusFactor,
  };
}

export function demoLog() {
  // a small synthetic git log
  const commits = [
    { hash: 'a1', author: 'Alice', email: 'a@x', date: '2026-01-10', subject: 'init', files: [{ path: 'src/index.js', insertions: 100, deletions: 0 }, { path: 'src/util.js', insertions: 40, deletions: 0 }] },
    { hash: 'a2', author: 'Bob', email: 'b@x', date: '2026-02-01', subject: 'add feature', files: [{ path: 'src/feature.js', insertions: 80, deletions: 0 }, { path: 'src/index.js', insertions: 20, deletions: 5 }] },
    { hash: 'a3', author: 'Alice', email: 'a@x', date: '2026-03-05', subject: 'refactor', files: [{ path: 'src/util.js', insertions: 10, deletions: 30 }, { path: 'src/feature.js', insertions: 5, deletions: 2 }] },
    { hash: 'a4', author: 'Charlie', email: 'c@x', date: '2026-04-12', subject: 'tests', files: [{ path: 'tests/test.js', insertions: 60, deletions: 0 }] },
    { hash: 'a5', author: 'Bob', email: 'b@x', date: '2026-05-20', subject: 'fix', files: [{ path: 'src/feature.js', insertions: 3, deletions: 10 }, { path: 'src/util.js', insertions: 2, deletions: 1 }] },
    { hash: 'a6', author: 'Alice', email: 'a@x', date: '2026-06-15', subject: 'docs', files: [{ path: 'README.md', insertions: 50, deletions: 0 }] },
  ];
  return commits;
}
