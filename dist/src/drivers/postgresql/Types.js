"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TYPE_TO_POSTGRES = void 0;
exports.getPostgresType = getPostgresType;
const exceptions_1 = require("../../exceptions");
exports.TYPE_TO_POSTGRES = {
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
function getPostgresType(type) {
    const upperType = type.toUpperCase();
    if (exports.TYPE_TO_POSTGRES[upperType]) {
        return exports.TYPE_TO_POSTGRES[upperType];
    }
    else {
        throw new exceptions_1.QueryError(`Unsupported type ${type}`, "D036");
    }
}
