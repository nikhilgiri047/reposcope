# Prior Art and Gap Analysis: RepoScope

RepoScope sits next to established tools in this space. This page describes what common
alternatives cover and where RepoScope adds value.

## Capability comparison

| Capability | RepoScope | Typical alternative |
| --- | :---: | :---: |
| Repository history metrics offline | Yes | Cloud platform |
| Contributor-removal impact simulation | Yes | No |
| Graph analytics: PageRank, SCC, communities | Yes | Rarely |

## The gap this project closes

Most repository metrics are locked inside cloud platforms. RepoScope runs offline on any git log: it finds churn hotspots, temporal coupling between files, the bus factor, code age, and simulates what happens when a contributor leaves. It also maps import graphs with PageRank, betweenness, SCCs, and community detection.

## What is intentionally out of scope

- No hosted service, user accounts, or cloud sync.
- No telemetry: all analysis runs locally on your machine.
- Input formats and languages are limited to those listed in the README.

## Status

This gap analysis is reviewed with each release. Comments and corrections are welcome in
[Discussions](https://github.com/nikhilgiri047/reposcope/discussions).
