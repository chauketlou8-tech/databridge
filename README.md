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

[![npm version](https://img.shields.io/badge/version-0.1.0--alpha-blue?style=for-the-badge)](https://npmjs.com/package/databridge)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![License](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=for-the-badge)](CONTRIBUTING.md)
</div>

---

## DataBridge

DataBridge is being restarted as a TypeScript database abstraction library. The restart is being built in small phases; this README describes the current restart implementation rather than the older feature set.

## Current status

- PostgreSQL connection and disconnection through `DataBridge.connect()` and `Database.close()`.
- `Schema` definitions with field type and option metadata.
- `Database.model(name, schema)` constructs and returns a `Model` containing its name, schema, and connected driver.
- Model, schema, and driver errors for missing model constructor arguments.

`db.model()` currently constructs a model object only. It does not create a PostgreSQL table or another provider's collection. CRUD methods, query execution, and schema enforcement are not implemented in the restart yet. Other providers from the older project are not part of the current restart implementation.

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
        minLength: 6,
        maxLength: 254,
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

console.log(User.getName());
console.log(User.getSchema().getFields());

await db.close();
```

Field options are currently represented as schema metadata. For example, `trim` does not yet transform values, and `unique` does not yet create or enforce a database constraint.

## Development

```bash
npm install
npm run build
npm test
```

## Next phase

Phase 3 will add a driver query contract and PostgreSQL-backed model creation, starting with creating a table from a model's schema. CRUD behavior and additional providers remain out of scope for that phase.

See [HISTORY.md](HISTORY.md) for restart progress and [CHANGELOG.md](CHANGELOG.md) for recorded changes.

## License

DataBridge is licensed under the MIT License. See [LICENSE](LICENSE).

## Contributing

Contributions are welcome. Please see [CONTRIBUTING.md](CONTRIBUTING.md).
