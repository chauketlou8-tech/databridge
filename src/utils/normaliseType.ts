import { DataType, valid_types } from "../schema";
import { SchemaError } from "../exceptions";
import { Types } from "../enums";

export function normaliseType(type: any): DataType {
    if (typeof type === "string") {
        const upper = type.toUpperCase() as any;

        if (valid_types.includes(upper)) {
            return upper as DataType;
        }

        throw new SchemaError(`Invalid type: "${type}"`, "D046");
    }

    if (typeof type === "number") {
        throw new SchemaError(`Invalid type: "${type}"`, "D046");
    }

    if (type === String) return "STRING";
    if (type === Number) return "NUMBER";
    if (type === Boolean) return "BOOLEAN";
    if (type === Date) return "DATE";
    if (type === Object) return "OBJECT";
    if (type === Array) return "ARRAY";
    if (type === Buffer) return "BUFFER";

    if (Object.values(Types).includes(type)) {
        return type as DataType;
    }

    throw new SchemaError(`Invalid type: "${type}"`, "D046");
}
