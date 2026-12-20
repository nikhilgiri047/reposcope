# reposcope

> **Most repo tools show you commits. RepoScope shows you risk.**

Offline Git repository and dependency analyzer: churn hotspots, temporal coupling, bus factor, code age, and contributor-removal impact simulation. Zero dependencies. Runs entirely offline.

**Who it's for:** engineering leads reviewing code ownership risk, developers finding hotspots before a refactor, and teams checking circular dependencies and version conflicts.

<p align="center">
  <a href="https://github.com/nikhilgiri047/reposcope/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/reposcope/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/reposcope/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/reposcope?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/dependencies-zero-0ea5e9" alt="Zero dependencies" />
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="RepoScope dashboard: churn hotspots, bus factor, and graph analytics" width="100%" />
</p>

### The 6 analysis features

Analyze any git repository and receive:

- **Churn hotspots** — ranked by change frequency and size
- **Temporal coupling** — files that always change together
- **Bus factor** — and contributor-removal impact simulation
- **File age** — and knowledge distribution
- **Import graph** — PageRank, betweenness, SCCs, and Louvain communities
- **Circular dependency** — and version conflict detection

### What you'll get

Analyze your repository and receive:

- **Churn hotspots** — ranked by change frequency and size
- **Temporal coupling** — files that always change together
- **Bus factor** — how many contributors you can lose before trouble
- **Contributor-removal impact** — simulation of losing a team member
- **File age** — and knowledge distribution across contributors
- **Import graph** — PageRank, betweenness centrality, SCCs, Louvain communities
- **Circular dependency detection**
- **Version conflict detection**
- **CLI** for terminals and scripts
- **Local dashboard** with hotspots, bus factor, and graph views
- **Zero runtime dependencies**

## Contents

- [Why reposcope?](#why-reposcope)
- [Key features](#key-features)
- [Quick start](#quick-start)
- [Example output](#example-output)
- [The 6 analysis features](#the-6-analysis-features)
- [How it works](#how-it-works)
- [API](#api)
- [Dashboard](#dashboard)
- [Limitations](#limitations)
- [Documentation](#documentation)
- [FAQ](#faq)
- [Getting help](#getting-help)
- [Contributing](#contributing)
- [License](#license)
- [Roadmap](#roadmap)

## Why reposcope?

Most repository metrics are locked inside cloud platforms. RepoScope runs offline on any git log: it finds churn hotspots, temporal coupling between files, the bus factor, code age, and simulates what happens when a contributor leaves. It also maps import graphs with PageRank, betweenness, SCCs, and community detection.

| | RepoScope | Typical alternative |
| --- | :---: | :---: |
| Repository history metrics offline | Yes | Cloud platform |
| Contributor-removal impact simulation | Yes | No |
| Graph analytics: PageRank, SCC, communities | Yes | Rarely |
| Circular dependency detection | Yes | Separate tool |

## Key features

- Churn hotspots ranked by change frequency and size
- Temporal coupling: files that always change together
- Bus factor and contributor-removal impact simulation
- File age and knowledge distribution
- Import graph with PageRank, betweenness, SCCs, and Louvain communities
- Circular dependency and version conflict detection
- CLI and local dashboard; zero runtime dependencies

## Quick start

**Requirements:** Node.js 18+. Zero runtime dependencies.

1. Install:

   ```bash
   npm install
   ```

2. Start the dashboard:

   ```bash
   npm start
   ```

   A local dashboard opens on port 8100 with hotspots, bus factor, and graph views.

3. Scan a repository:

   ```bash
   node src/cli.js scan --path .
   ```

4. Output as JSON:

   ```bash
   node src/cli.js scan --path . --format json
   ```

## Example output

```
RepoScope v1.0.0
Repository: my-project
Commits: 1,247 (last 12 months)
Contributors: 8

Churn hotspots:
  1. src/core/engine.js — 89 changes, 4,200 lines changed
  2. src/api/routes.js — 67 changes, 2,100 lines changed
  3. src/db/models.js — 54 changes, 1,800 lines changed

Bus factor: 2 (alice and bob)
  Risk: losing alice removes 45% of knowledge
  Risk: losing bob removes 32% of knowledge

Temporal coupling:
  src/auth/login.js ↔ src/auth/session.js (coupling: 0.92)
  src/api/users.js ↔ src/db/users.js (coupling: 0.87)

Code age:
  Oldest file: src/utils/helpers.js (3.2 years)
  Newest file: src/features/new.js (2 days)
  Average age: 1.4 years

Import graph:
  PageRank top: src/core/engine.js (0.15)
  SCCs: 3 (2 circular dependencies found)
  Communities: 5 (Louvain)
```

## The 6 analysis features

**Churn hotspots** — ranked by change frequency and size. Find which files change the most and need refactoring.

**Temporal coupling** — files that always change together. Identify hidden dependencies between files.

**Bus factor** — how many contributors you can lose before trouble. Know your knowledge concentration risk.

**Contributor-removal impact** — simulation of losing a team member. See what breaks when someone leaves.

**Import graph** — PageRank, betweenness centrality, SCCs, Louvain communities. Analyze your code's dependency structure.

**Circular dependency detection** — find and fix circular imports before they cause problems.

## How it works

The analysis is deterministic and explainable. Core building blocks:

- Temporal coupling from commit co-change
- Bus factor and knowledge concentration
- PageRank, betweenness centrality, and Louvain communities
- SCC detection for circular dependencies

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## API

```js
import { analyze, getHotspots, getBusFactor, getGraph } from 'reposcope';

const result = analyze('.');
console.log(result.commits, result.contributors, result.files);

const hotspots = getHotspots(result);
console.log(hotspots[0].file, hotspots[0].changes, hotspots[0].linesChanged);

const busFactor = getBusFactor(result);
console.log(busFactor.factor, busFactor.risk, busFactor.keyContributors);

const graph = getGraph(result);
console.log(graph.pageRank, graph.sccs, graph.communities);
```

Advanced helpers are available on the same instance: `getTemporalCoupling, getCodeAge, getRemovalImpact, getCircularDeps`.

## Dashboard

The local dashboard (`ui/dashboard.html`) shows hotspots, bus factor, and graph views. It supports light and dark themes. It runs fully offline: no CDNs, no network calls.

## Limitations

- Input must be a git repository.
- Bus factor uses commit history; knowledge not in commits is not measured.
- Import graph requires a supported language; unsupported languages are skipped.
- The dashboard shows sample data; scan your own repo to see real numbers.

## Documentation

- [`docs/`](docs/) — architecture, API, and benchmarks (BENCHMARKS.md, DESIGN.md)
- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## FAQ

**Does it run in a browser?** The dashboard is plain HTML/CSS/JS and works offline. The reposcope engine runs on Node.js.

**Can I use it in CI?** Yes. Call the API functions in a Node script and fail the build on bus factor below threshold.

**Does it send data anywhere?** No. All computation runs on your machine.

**Why not just use GitHub Insights?** GitHub Insights is cloud-only. RepoScope runs offline on any git repository.

## Getting help

- Open an [issue](https://github.com/nikhilgiri047/reposcope/issues) for bugs or feature requests.
- Start a [discussion](https://github.com/nikhilgiri047/reposcope/discussions) for questions.
- See [SECURITY.md](SECURITY.md) to report a vulnerability privately.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

```bash
npm install
npm test
```

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/reposcope). See [LICENSE](LICENSE). This project is free to use, modify, and distribute.

## Roadmap

- [ ] GitHub Action for CI repository analysis
- [ ] More language support for import graphs
- [ ] VS Code extension with inline insights
- [ ] More graph algorithms (PageRank variants, Louvain tuning)

## Star this repo

If reposcope helps you understand your repository, please star the repo. It helps others discover the project.

## Star history

<p align="center">
  <a href="https://star-history.com/#nikhilgiri047/reposcope&Date"><img src="https://api.star-history.com/svg?repos=nikhilgiri047/reposcope&type=Date" alt="Star history chart" width="600" /></a>
</p>
