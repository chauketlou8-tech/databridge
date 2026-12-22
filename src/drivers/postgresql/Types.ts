import { QueryError } from "../../exceptions";

export const TYPE_TO_POSTGRES: Record<string, string> = {
    "STRING": "varchar",
    "NUMBER": "double precision",
    "BOOLEAN": "boolean",
    "DATE": "date",
    "TIME": "time",
    "TIMESTAMP": "timestamp",
    "OBJECT": "jsonb",
    "ARRAY": "jsonb",
    "BUFFER": "bytea",
    "UUID": "uuid",
    "DECIMAL": "decimal",
    "TEXT": "text",
    "INTEGER": "integer",
    "JSON": "json",
    "ENUM": "varchar(255)",
    "BIGINT": "bigint",
    "SMALLINT": "smallint",
    "FLOAT": "real",
    "DOUBLE": "double precision",
    "CHAR": "char",
    "VARCHAR": "varchar",
    "JSONB": "jsonb",
    "INTERVAL": "interval",
    "MONEY": "money",
    "INET": "inet",
    "CIDR": "cidr",
    "BIT": "bit"
};

export function getPostgresType(type: string): string {
    const upperType = type.toUpperCase();
    if (TYPE_TO_POSTGRES[upperType]) {
        return TYPE_TO_POSTGRES[upperType];
    }

    else {
        throw new QueryError(`Unsupported type ${type}`, "D036");
    }
}
