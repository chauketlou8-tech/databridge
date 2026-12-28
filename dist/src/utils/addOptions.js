"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addOptions = addOptions;
function addOptions(field, columns) {
    if (field.getRequired() || !field.getNullable()) {
        columns += "not null ";
    }
    if (field.getUnique()) {
        columns += "unique ";
    }
    if (field.getMin() || field.getMin() === 0) {
        columns += `check ("${field.getField().replace(/"/g, '""')}" >= ${field.getMin()}) `;
    }
    if (field.getMax() || field.getMax() === 0) {
        columns += `check ("${field.getField().replace(/"/g, '""')}" <= ${field.getMax()}) `;
    }
    if (field.getMinLength() || field.getMinLength() === 0) {
        columns += `check (length("${field.getField().replace(/"/g, '""')}") >= ${field.getMinLength()}) `;
    }
    if (field.getMaxLength() || field.getMaxLength() === 0) {
        columns += `check (length("${field.getField().replace(/"/g, '""')}") <= ${field.getMaxLength()}) `;
    }
    if (field.getMinItems() || field.getMinItems() === 0) {
        columns += `check (jsonb_array_length("${field.getField().replace(/"/g, '""')}") >= ${field.getMinItems()}) `;
    }
    if (field.getMaxItems() || field.getMaxItems() === 0) {
        columns += `check (jsonb_array_length("${field.getField().replace(/"/g, '""')}") <= ${field.getMaxItems()}) `;
    }
    if (field.getEnum() && field.getEnum().length > 0) {
        columns += `check ("${field.getField().replace(/"/g, '""')}" in (${field.getEnum().map(e => `'${String(e).replace(/'/g, "''")}'`).join(", ")})) `;
    }
    if (field.getDefault() !== undefined) {
        let type = field.getType();
        if (field.getDefault() === null) {
            columns += "default null";
            type = null;
        }
        if (type === "STRING" || type === "TEXT" || type === "ENUM" || type === "DATE" || type === "TIME" || type === "TIMESTAMP" || type === "CHAR" || type === "VARCHAR") {
            columns += `default '${String(field.getDefault()).replace(/'/g, "''")}'`;
        }
        else if (type === "NUMBER" || type === "DECIMAL" || type === "BOOLEAN" || type === "INTEGER" || type === "BIGINT" || type === "SMALLINT" || type === "FLOAT" || type === "DOUBLE" || type === "MONEY") {
            columns += `default ${field.getDefault()}`;
        }
        else if (type === "BUFFER") {
            columns += `default '\\x${field.getDefault().toString("hex")}'::bytea`;
        }
        else if (type === "ARRAY" || type === "OBJECT" || type === "JSONB") {
            columns += `default '${JSON.stringify(field.getDefault()).replace(/'/g, "''")}'::jsonb`;
        }
        else if (type === "JSON") {
            columns += `default '${JSON.stringify(field.getDefault()).replace(/'/g, "''")}'::json`;
        }
        else if (type === "INTERVAL" || type === "INET" || type === "CIDR" || type === "BIT" || type === "UUID") {
            columns += `default '${String(field.getDefault()).replace(/'/g, "''")}'::${type.toLowerCase()}`;
        }
    }
    return columns;
}
