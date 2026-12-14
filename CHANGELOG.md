# Changelog

All notable changes to this project are documented here.

## [0.2.1] - 2026-12-14

- Record creation time for new messages. Preserve older messages with a null timestamp.
- Add a PowerShell command to switch between two images.

## [0.2.0] - 2026-12-14

- Show version in Swagger and GET /version. Test the API against PostgreSQL in CI.

- Add CI checks, GHCR image publishing, and semver-tagged releases.
- Add pytest coverage for the guestbook API and operational rollback guidance.
- Allow deployments to select an immutable container image tag through Compose.

## [0.1.0] - 2026-10-30

- Initial FastAPI guestbook backed by PostgreSQL.
- Add Docker Compose, persistent database storage, and health checks.