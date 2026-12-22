# Changelog

All notable changes to this project will be documented here.

## Unreleased

### Added
- Restarted DataBridge as a new project.
- Added the PostgreSQL connection lifecycle and a Jest test for connecting and closing the pool.
- Added schema fields and a `Database.model(name, schema)` construction path that returns a model with its name, schema, and driver.
- Added model-construction error checks and Jest coverage for model creation and missing arguments.
- Added the driver query contract and PostgreSQL query execution.
- Made `Database.model(name, schema)` create the PostgreSQL table from schema fields before returning.
- Added PostgreSQL mappings for supported field types, constraints, precision/scale, and defaults.
- Added mocked PostgreSQL tests for table creation and query failures.

### Planned
- Add PostgreSQL CRUD operations to `Model` in Phase 4.
