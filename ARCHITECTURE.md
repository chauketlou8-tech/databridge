# DataBridge Architecture

This document describes the restart implementation as it exists today. PostgreSQL is the only implemented provider. Model creation is supported; CRUD operations are planned for Phase 4.

## Main components

| Component | Responsibility |
| --- | --- |
| `DataBridge` | Creates a driver, connects it, and returns a `Database`. |
| `Database` | Holds the connected driver, creates models, and closes the connection. |
| `Schema` | Builds and exposes the fields declared by the caller. |
| `Field` | Normalizes a field type and validates/stores its options. |
| `Model` | Holds a model name, schema, and driver; requests backing-table creation. |
| `ModelFactory` | Constructs a model and awaits its table creation before returning it. |
| `Driver` | Defines `connect()`, `disconnect()`, `isConnected()`, and `query()`. |
| `BaseQuery` | Validates a generic query and exposes its model, schema, and driver to provider queries. |
| `PostgreSQLDriver` | Manages the `pg` pool and awaits PostgreSQL query execution. |
| `PostgreSQLQuery` | Checks for an existing table, maps schema fields to PostgreSQL SQL, and executes `CREATE TABLE`. |

## Connection flow

```text
DataBridge.connect(config)
  -> DriverFactory creates PostgreSQLDriver
  -> PostgreSQLDriver.connect() checks the pool
  -> DataBridge returns Database(driver)
```

`Database` requires a connected driver. Other provider names may appear in configuration types, but no other provider driver is implemented in the restart.

## Model and table creation flow

```text
Database.model(name, schema)
  -> ModelFactory.createModel(name, schema, driver)
  -> construct and validate Model
  -> Model.createModel() calls driver.query({ operation: "createModel", model })
  -> PostgreSQLDriver.query() constructs PostgreSQLQuery and awaits run()
  -> PostgreSQLQuery checks information_schema.tables
  -> PostgreSQLQuery maps fields and executes CREATE TABLE
  -> return Model
```

If a table with the model name already exists, model creation rejects with a schema error. The model name and field names are quoted in generated SQL; model names are also validated as simple SQL identifiers.

## Schema to PostgreSQL mapping

`Schema` creates one `Field` per declared property. The field type can be declared with a JavaScript constructor, a type-name string, a `Types` value, or an options object containing `type` and field options.

The PostgreSQL driver maps the supported `DataType` values to PostgreSQL types. For options objects, table creation emits supported `NOT NULL`, `UNIQUE`, numeric/length/array checks, enum checks, defaults, and precision/scale declarations. The lowercase option keys `minlength` and `maxlength` are used for length bounds.

`trim`, `lowercase`, and `uppercase` are stored as field metadata. They do not transform values because model writes are not implemented yet.

## Query contract

The generic query currently carries an operation name and a `Model`. The driver query method returns `Promise<void>`; for the current `createModel` operation, it resolves after the SQL command finishes and rejects on failure. CRUD result types and query shapes will be defined with Phase 4 operations.

## Current boundary

- Implemented: PostgreSQL connection lifecycle, schema/field construction, and PostgreSQL-backed table creation.
- Not implemented: model insert/select/update/delete operations, data transformation on writes, migrations, transactions, and other database providers.
- Phase 4 scope: define and implement PostgreSQL CRUD methods with parameterized SQL and mocked tests.
