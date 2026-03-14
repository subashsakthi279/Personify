# Contributing to Personify

Thank you for your interest in contributing! Here's how to get started.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/Personify.git`
3. Create a feature branch: `git checkout -b feature/your-feature-name`
4. Copy `.env.example` to `.env` and fill in your values
5. Start the stack: `docker compose up`

## Branch Strategy

| Branch  | Purpose                                      |
|---------|----------------------------------------------|
| `main`  | Stable source code + EC2 deployment          |
| `devops`| Full DevOps pipeline — Docker, K8s, Terraform, CI/CD |

## Pull Request Guidelines

- Keep PRs focused — one feature or fix per PR
- Write a clear description of what changed and why
- Make sure `docker compose up` works before submitting
- Run `npm run lint` in the `backend/` folder before pushing

## Reporting Issues

Open an issue with:
- What you expected to happen
- What actually happened
- Steps to reproduce
- Your OS, Node version, and Docker version

## Code Style

- Use `const`/`let`, no `var`
- Async/await over raw promises
- Meaningful variable names — no single letters except loop indices
