"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchemaError = void 0;
class SchemaError extends Error {
    constructor(message, statusCode = "D047") {
        super(message);
        this.statusCode = statusCode;
        this.name = "SchemaError";
    }
    getStatusCode() {
        return this.statusCode;
    }
}
exports.SchemaError = SchemaError;
