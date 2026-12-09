# Design — RepoScope

## Research (prior art)

- Git's own `git shortlog`, `git log --stat`, `git log --numstat`.
- Code Maat (Adam Tornhill) — temporal coupling and hotspot analysis from VCS logs.
- "Your Code as a Crime Scene" (Tornhill) — hotspots = complexity × churn.
- bus factor literature: "Bus Factor in Practice" (Avelino et al. 2016).

## World-first capability

**Offline contributor-removal impact simulation combined with temporal-coupling hotspot map:**
paste a `git log --numstat` and instantly see which files become orphaned if a
given contributor leaves (bus factor per author), which files change together
(temporal coupling) suggesting module boundaries, and a ranked hotspot list — all
without GitHub API or cloud. Code Maat produces reports; RepoScope runs in the
browser with live what-if simulation.

## Architecture

- `src/repo/engine.js` — parseGitLog, analyze, contributorImpact, demoLog.
- `src/server.js` — node:http API + static.
- `src/cli.js` — CLI.

## Limitations

- No code complexity metric (no AST); hotspots use churn only.
- Bus factor is a greedy approximation.
- Date parsing assumes ISO-ish; age uses client clock.
- Coupling is commit co-occurrence, not semantic.
