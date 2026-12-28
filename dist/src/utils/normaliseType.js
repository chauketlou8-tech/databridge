"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normaliseType = normaliseType;
const schema_1 = require("../schema");
const exceptions_1 = require("../exceptions");
const enums_1 = require("../enums");
function normaliseType(type) {
    if (typeof type === "string") {
        const upper = type.toUpperCase();
        if (schema_1.valid_types.includes(upper)) {
            return upper;
        }
        throw new exceptions_1.SchemaError(`Invalid type: "${type}"`, "D046");
    }
    if (typeof type === "number") {
        throw new exceptions_1.SchemaError(`Invalid type: "${type}"`, "D046");
    }
    if (type === String)
        return "STRING";
    if (type === Number)
        return "NUMBER";
    if (type === Boolean)
        return "BOOLEAN";
    if (type === Date)
        return "DATE";
    if (type === Object)
        return "OBJECT";
    if (type === Array)
        return "ARRAY";
    if (type === Buffer)
        return "BUFFER";
    if (Object.values(enums_1.Types).includes(type)) {
        return type;
    }
    throw new exceptions_1.SchemaError(`Invalid type: "${type}"`, "D046");
}
