<div align="center">

<pre>
██████╗  █████╗ ████████╗ █████╗ ██████╗ ██████╗ ██╗██████╗  ██████╗ ███████╗
██╔══██╗██╔══██╗╚══██╔══╝██╔══██╗██╔══██╗██╔══██╗██║██╔══██╗██╔════╝ ██╔════╝
██║  ██║███████║   ██║   ███████║██████╔╝██████╔╝██║██║  ██║██║  ███╗█████╗
██║  ██║██╔══██║   ██║   ██╔══██║██╔══██╗██╔══██╗██║██║  ██║██║   ██║██╔══╝
██████╔╝██║  ██║   ██║   ██║  ██║██████╔╝██║  ██║██║██████╔╝╚██████╔╝███████╗
╚═════╝ ╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝╚═════╝ ╚═╝  ╚═╝╚═╝╚═════╝  ╚═════╝ ╚══════╝
</pre>

  <h1>DataBridge</h1>
  <p><strong>One API to rule them all</strong></p>
  <p><em>Unified database abstraction for the modern TypeScript era</em></p>

[![npm version](https://img.shields.io/badge/version-1.0.0-blue?style=for-the-badge)](https://npmjs.com/package/databridge)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![License](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=for-the-badge)](CONTRIBUTING.md)
</div>

---

## DataBridge

DataBridge is being restarted as a TypeScript database abstraction library. The restart is being built in small phases; this README describes the current restart implementation rather than the older feature set.

## Current status

- PostgreSQL connection and disconnection through `DataBridge.connect()` and `Database.close()`.
- `Schema` definitions with field types and options.
- `Database.model(name, schema)` creates a PostgreSQL table from the schema and returns the model after table creation succeeds.
- PostgreSQL type mapping, column constraints, precision/scale, and default SQL generation.
- A driver query contract and mocked PostgreSQL tests for model creation.

PostgreSQL is the only implemented provider. `db.model()` creates the backing table and rejects if a table with that name already exists. CRUD operations are not implemented yet. `trim`, `lowercase`, and `uppercase` are schema metadata until a write operation applies them.

## Installation

For local development, clone the repository and install its dependencies:

```bash
git clone https://github.com/chauketlou8-tech/databridge.git
cd databridge
npm install
```

## Quick start

```typescript
import { DataBridge, Schema, Types } from "databridge";

const db = await DataBridge.connect({
    provider: "postgres",
    url: "postgres://localhost:5432/app",
});

const userSchema = new Schema({
    id: { type: Types.uuid, required: true, unique: true },
    email: {
        type: Types.string,
        required: true,
        unique: true,
        trim: true,
        minlength: 6,
        maxlength: 254,
    },
    age: { type: Types.number, min: 13, max: 120, default: 18 },
    status: {
        type: Types.enum,
        enum: ["active", "inactive"],
        default: "active",
    },
    tags: { type: Types.array, minItems: 0, maxItems: 10, default: [] },
});

const User = await db.model("User", userSchema);

console.log(User.getName()); //User
console.log(User.getSchema().getFields()); // [ Field, Field, Field, Field, Field ]

await db.close();
```

`await db.model()` creates the PostgreSQL table before it returns. Options such as `required`, `unique`, numeric bounds, length bounds, array bounds, enum values, defaults, and precision/scale are used when generating the table. `trim`, `lowercase`, and `uppercase` remain metadata until CRUD writes are implemented.

## Development

```bash
npm install
npm run build
npm test
```

## Next phase

Phase 4 will add PostgreSQL CRUD operations to `Model`, with parameterized query execution and focused mocked tests. Other providers remain out of scope.

See [HISTORY.md](HISTORY.md) for restart progress and [CHANGELOG.md](CHANGELOG.md) for recorded changes.

## License

DataBridge is licensed under the MIT License. See [LICENSE](LICENSE).

## Contributing

Contributions are welcome. Please see [CONTRIBUTING.md](CONTRIBUTING.md).
