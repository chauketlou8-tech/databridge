# DataBridge Restart Progress

## Current phase

Phase 2 is complete. The `db.model(name, schema)` path constructs a `Model` holding its name, schema, and connected driver. Missing name, schema, or driver values raise the corresponding model, schema, or driver error.

Phase 3 will add PostgreSQL-backed model creation. The first goal is to define a driver query contract and have model creation create a table from the supplied schema. Keep CRUD operations and other providers out of Phase 3 unless explicitly added to its scope.

## Current state

- `Schema` constructs `Field` instances and exposes them through `getFields()` and `getField(name)`.
- `Field` parses and exposes `required`, `trim`, `unique`, `min`, `max`, `minLength`, `maxLength`, `minItems`, `maxItems`, `enum`, and `default` options.
- The package entry point re-exports the public modules.
- `Database` holds a connected driver. `Database.model()` delegates construction to `ModelFactory` and returns a `Model`.
- `Model` stores its name, schema, and driver and checks for missing constructor arguments.
- The driver contract supports `connect()`, `disconnect()`, and `isConnected()`; it does not yet expose query execution.
- `tests/schema.test.ts` covers schema construction and field options. `tests/model.test.ts` covers model construction and missing-argument errors. Test/build status has not been recorded.

## Phase 3 work

1. Add a query operation to the driver contract and implement it for PostgreSQL.
2. Define how the schema's field types and options map to PostgreSQL columns and constraints.
3. Make PostgreSQL model creation create the backing table, using the model name and schema.
4. Add focused tests for query delegation and table creation, with the PostgreSQL client mocked.

## Scope notes

- Phase 2 only constructs a model object; it does not create a table or collection.
- `trim` and `unique` are schema metadata until a model or database operation applies them.
- Defer CRUD behavior and additional providers.
