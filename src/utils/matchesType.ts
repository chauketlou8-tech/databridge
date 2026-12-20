import type { DataType } from "../schema";
import { isUUID } from "./isuuid";

function isJsonValue(value: unknown, seen = new WeakSet<object>()): boolean {
    if (value === null || typeof value === "string" || typeof value === "boolean") {
        return true;
    }

    if (typeof value === "number") {
        return Number.isFinite(value);
    }

    if (typeof value !== "object" || seen.has(value)) {
        return false;
    }

    seen.add(value);

    const valid = Array.isArray(value) ? value.every(item => isJsonValue(item, seen)) : (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null) && Object.values(value).every(item => isJsonValue(item, seen));
    seen.delete(value);

    return valid;
}

export function matchesType(type: DataType, value: unknown): boolean {
    switch (type) {
        case "STRING": case "ENUM": case "TEXT":
            return typeof value === "string";

        case "UUID":
            return typeof value === "string" && isUUID(value);

        case "NUMBER": case "DECIMAL":
            return typeof value === "number" && Number.isFinite(value);

        case "BOOLEAN":
            return typeof value === "boolean";

        case "DATE":
            return value instanceof Date && Number.isFinite(value.getTime());

        case "OBJECT":
            return value !== null && typeof value === "object" && !Array.isArray(value) && !Buffer.isBuffer(value) && !(value instanceof Date);

        case "ARRAY":
            return Array.isArray(value);

        case "BUFFER":
            return Buffer.isBuffer(value);

        case "JSON":
            return isJsonValue(value);
    }
}
