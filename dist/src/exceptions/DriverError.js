"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DriverError = void 0;
class DriverError extends Error {
    constructor(message, statusCode = "D025") {
        super(message);
        this.statusCode = statusCode;
        this.name = "DriverError";
    }
    getStatusCode() {
        return this.statusCode;
    }
}
exports.DriverError = DriverError;
