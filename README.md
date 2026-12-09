# RepoScope

**Offline repository analyzer.** Paste the output of `git log --numstat` and get
churn hotspots, temporal coupling, contributor stats, code-age distribution,
bus factor, and a live "what if this contributor leaves?" impact simulation.
One Node process, zero network.

```
$ reposcope serve
# open http://127.0.0.1:8100
```

Collect a log:

```bash
git log --all --numstat --date=iso --pretty=format:'COMMIT|%H|%an|%ae|%ad|%s' > repo.log
```

## World-first

Live contributor-removal impact simulation: remove a contributor and instantly
see orphaned files, at-risk files, and the new bus factor. Code Maat (Tornhill)
computes temporal coupling in batch; RepoScope does it interactively in the
browser with what-if simulation.

## Quickstart

```bash
cd reposcope
npm test          # 6 tests
npm run lint
npm start         # http://127.0.0.1:8100
```

## Docker

```bash
docker compose up --build
```

## License

MIT
