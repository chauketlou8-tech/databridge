"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.matchesType = matchesType;
const isuuid_1 = require("./isuuid");
const node_net_1 = require("node:net");
function isIpWithPrefix(value, requireNetwork) {
    const parts = value.split("/");
    if (parts.length > 2)
        return false;
    const address = parts[0];
    const version = (0, node_net_1.isIP)(address);
    if (version === 0)
        return false;
    if (parts.length === 1)
        return !requireNetwork;
    const prefixText = parts[1];
    if (!/^\d+$/.test(prefixText))
        return false;
    const prefix = Number(prefixText);
    const width = version === 4 ? 32 : 128;
    if (prefix < 0 || prefix > width)
        return false;
    if (!requireNetwork || prefix === width)
        return true;
    let addressBits;
    if (version === 4) {
        addressBits = address.split(".").reduce((bits, octet) => (bits << 8n) | BigInt(Number(octet)), 0n);
    }
    else {
        const halves = address.split("::");
        const parseSide = (side) => side ? side.split(":").map(part => parseInt(part || "0", 16)) : [];
        const left = parseSide(halves[0]);
        const right = halves.length === 2 ? parseSide(halves[1]) : [];
        const groups = halves.length === 2 ? [...left, ...Array(8 - left.length - right.length).fill(0), ...right] : left;
        if (groups.length !== 8 || groups.some(group => !Number.isInteger(group) || group < 0 || group > 0xffff))
            return false;
        addressBits = groups.reduce((bits, group) => (bits << 16n) | BigInt(group), 0n);
    }
    const hostBits = BigInt(width - prefix);
    return (addressBits & ((1n << hostBits) - 1n)) === 0n;
}
function isInterval(value) {
    const iso = /^P(?=\d|T\d)(?:\d+Y)?(?:\d+M)?(?:\d+D)?(?:T(?:\d+H)?(?:\d+M)?(?:\d+(?:\.\d+)?S)?)?$/i;
    const postgres = /^[+-]?(?:\d+(?:\.\d+)?\s+(?:years?|mons?|months?|days?|hours?|minutes?|mins?|seconds?|secs?)(?:\s+|$))*[+-]?(?:(?:\d+\s+)?\d{1,2}:\d{2}(?::\d{2}(?:\.\d+)?)?|\d+(?:\.\d+)?)?$/i;
    return iso.test(value) || (postgres.test(value) && /\d/.test(value));
}
function isJsonValue(value, seen = new WeakSet()) {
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
function matchesType(type, value) {
    switch (type) {
        case "STRING":
        case "ENUM":
        case "TEXT":
        case "CHAR":
        case "VARCHAR":
            return typeof value === "string";
        case "INET":
            return typeof value === "string" && isIpWithPrefix(value, false);
        case "CIDR":
            return typeof value === "string" && isIpWithPrefix(value, true);
        case "BIT":
            return typeof value === "string" && /^[01]+$/.test(value);
        case "INTERVAL":
            return typeof value === "string" && isInterval(value);
        case "UUID":
            return typeof value === "string" && (0, isuuid_1.isUUID)(value);
        case "INTEGER":
            return typeof value === "number" && Number.isInteger(value) && value >= -2147483648 && value <= 2147483647;
        case "SMALLINT":
            return typeof value === "number" && Number.isInteger(value) && value >= -32768 && value <= 32767;
        case "BIGINT":
            if (typeof value === "bigint") {
                return value >= -(1n << 63n) && value <= (1n << 63n) - 1n;
            }
            return typeof value === "number" && Number.isSafeInteger(value);
        case "NUMBER":
        case "DECIMAL":
        case "FLOAT":
        case "DOUBLE":
        case "MONEY":
            return typeof value === "number" && Number.isFinite(value);
        case "BOOLEAN":
            return typeof value === "boolean";
        case "DATE":
            return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && (() => {
                const [year, month, day] = value.split("-").map(Number);
                const date = new Date(Date.UTC(year, month - 1, day));
                return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
            })();
        case "TIMESTAMP":
            return value instanceof Date && Number.isFinite(value.getTime());
        case "TIME":
            return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d{1,6})?)?$/.test(value);
        case "OBJECT":
            return value !== null && typeof value === "object" && !Array.isArray(value) && !Buffer.isBuffer(value) && !(value instanceof Date);
        case "ARRAY":
            return Array.isArray(value);
        case "BUFFER":
            return Buffer.isBuffer(value);
        case "JSON":
        case "JSONB":
            return isJsonValue(value);
        default:
            return false;
    }
}
