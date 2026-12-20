# Changelog

All notable changes to this project will be documented here.

## Unreleased

### Added
- Restarted DataBridge as a new project.
- Added the PostgreSQL connection lifecycle and a Jest test for connecting and closing the pool.
- Added schema fields and a `Database.model(name, schema)` construction path that returns a model with its name, schema, and driver.
- Added model-construction error checks and Jest coverage for model creation and missing arguments.

### Planned
- Add PostgreSQL model/table creation through a driver query contract in Phase 3.
