"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConnectionError = void 0;
class ConnectionError extends Error {
    constructor(message, statusCode = "D016") {
        super(message);
        this.statusCode = statusCode;
        this.name = "ConnectionError";
    }
    getStatusCode() {
        return this.statusCode;
    }
}
exports.ConnectionError = ConnectionError;
