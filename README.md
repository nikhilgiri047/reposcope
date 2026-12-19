<div align="center">
  <img src="docs/banner.svg" alt="RepoScope banner" width="100%" />
</div>

<p align="center">
  <a href="https://github.com/nikhilgiri047/reposcope/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/reposcope/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/reposcope/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/reposcope?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <a href="https://github.com/nikhilgiri047/reposcope/stargazers"><img src="https://img.shields.io/github/stars/nikhilgiri047/reposcope?style=social" alt="GitHub stars" /></a>
</p>

<h3 align="center">Understand any git repository offline: churn hotspots, bus factor, coupling, and contributor risk.</h3>

<p align="center">Offline Git repository and dependency analyzer: churn hotspots, temporal coupling, bus factor, code age, and contributor-removal impact simulation.</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> &middot;
  <a href="#key-features"><strong>Features</strong></a> &middot;
  <a href="#how-it-works"><strong>How it works</strong></a> &middot;
  <a href="https://github.com/nikhilgiri047/reposcope/discussions"><strong>Discussions</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="RepoScope dashboard" width="100%" />
</p>

## Why RepoScope?

Most repository metrics are locked inside cloud platforms. RepoScope runs offline on any git log: it finds churn hotspots, temporal coupling between files, the bus factor, code age, and simulates what happens when a contributor leaves. It also maps import graphs with PageRank, betweenness, SCCs, and community detection.

| | RepoScope | Typical alternative |
| --- | :---: | :---: |
| Repository history metrics offline | Yes | Cloud platform |
| Contributor-removal impact simulation | Yes | No |
| Graph analytics: PageRank, SCC, communities | Yes | Rarely |

## Who it's for

- Engineering leads reviewing code ownership risk
- Developers finding hotspots before a refactor
- Teams checking circular dependencies and version conflicts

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

```bash
npm install
npm start
node src/cli.js scan --path .
```

A local dashboard opens on port 8100 with hotspots, bus factor, and graph views.

## Usage

```bash
node src/cli.js serve --port 8100
node src/cli.js scan --path . --format json
```

## How it works

The analysis is deterministic and explainable. Core building blocks:

- Temporal coupling from commit co-change
- Bus factor and knowledge concentration
- PageRank, betweenness centrality, and Louvain communities

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## Documentation

- [`docs/`](docs/) — architecture, API, and benchmarks (BENCHMARKS.md, DESIGN.md)
- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/reposcope). See [LICENSE](LICENSE).
