# RepoScope

Offline repository dependency scope analyzer. Built for developers who need to map import trees, detect circular dependencies, and find version conflicts — without uploading code.

![tests](https://img.shields.io/badge/tests-?%20passing-brightgreen)
![runtime deps](https://img.shields.io/badge/runtime%20deps-0-blue)
![network](https://img.shields.io/badge/network-offline-lightgrey)
![license](https://img.shields.io/badge/license-MIT-green)

Offline repository dependency scope analyzer. Map import trees, detect circular dependencies, and find version conflicts — without uploading code to external services.

## Quickstart

```bash
npm install
npm start
# or: node src/cli.js scan --path .
```

Expected: a local dashboard opens with dependency graph and analysis.

## Why it exists

Most dependency analysis tools require uploading code to external services. RepoScope does everything locally — mapping import trees, detecting circular dependencies, and finding version conflicts in one process.

## Who it's for

- Developers auditing dependency graphs
- Teams checking for circular dependencies
- Engineers resolving version conflicts
- Anyone who needs offline dependency analysis

## Key features

- Map import trees and module relationships
- Detect circular dependencies
- Find version conflicts across package.json, requirements.txt, etc.
- Visualize dependency graph
- Light and dark themes, strict CSP, no CDNs

## Badges

![tests](https://img.shields.io/badge/tests-?%20passing-brightgreen)
![runtime deps](https://img.shields.io/badge/runtime%20deps-0-blue)
![network](https://img.shields.io/badge/network-offline-lightgrey)
![license](https://img.shields.io/badge/license-MIT-green)

## Documentation

- `docs/` — dependency graph guide, circular detection method

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

See [SECURITY.md](SECURITY.md).


## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=nikhilgiri047/reposcope&type=Date)](https://star-history.com/#nikhilgiri047/reposcope&Date)

## License

MIT