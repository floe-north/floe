# Contributing to floe

Thank you for considering contributing to floe.

## Development Setup

1. Install Rust (stable) via rustup
2. Install Node.js 18+ for SDK development
3. Clone the repository:

```bash
git clone https://github.com/floe-north/floe.git
cd floe
```

4. Build the workspace:

```bash
cargo build --workspace
```

5. Run tests:

```bash
cargo test --workspace
cd sdk && npm install && npm test
```

## Pull Request Process

1. Fork the repository and create a feature branch
2. Write tests for new functionality
3. Ensure all tests pass locally
4. Submit a pull request with a clear description of changes

## Code Style

- Rust: follow rustfmt configuration in rustfmt.toml
- TypeScript: follow existing code conventions
- Commit messages: use conventional commits (feat:, fix:, docs:, etc.)

## Reporting Issues

Open an issue on GitHub with:
- A clear title and description
- Steps to reproduce (if applicable)
- Expected vs actual behavior
- Environment details (OS, Rust version, Node version)
