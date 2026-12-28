"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isUUID = isUUID;
function isUUID(value) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
