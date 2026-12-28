"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModelError = void 0;
class ModelError extends Error {
    constructor(message, statusCode = "D056") {
        super(message);
        this.statusCode = statusCode;
        this.name = "ModelError";
    }
    getStatusCode() {
        return this.statusCode;
    }
}
exports.ModelError = ModelError;
