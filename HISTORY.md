# History

## 2026-12-17

### Project Restart
- Restarted DataBridge as a new project.
- Established the initial PostgreSQL connection and disconnection flow.
- Added a Jest test covering the PostgreSQL pool health check and close operation.

## 2026-12-20

### Phase 2: Model Construction
- Added schema field definitions and public schema accessors.
- Added `Model` and `ModelFactory`; `Database.model(name, schema)` now returns a model holding the name, schema, and connected driver.
- Added model, schema, and driver errors for missing model constructor arguments.
- Added Jest coverage for schema construction and model construction/error cases.

## 2026-12-22

### Phase 3: PostgreSQL Model Creation
- Added `query(query): Promise<void>` to the driver contract and implemented PostgreSQL query execution.
- Made `Database.model()` await model creation and PostgreSQL table creation.
- Added PostgreSQL type mappings and schema-driven column constraints, precision/scale, and defaults.
- Added mocked PostgreSQL tests for model creation, generated SQL, existing tables, and query failures.
- Set Phase 4 to PostgreSQL CRUD operations on `Model`.
