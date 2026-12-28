"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProviderError = void 0;
class ProviderError extends Error {
    constructor(message, statusCode = "D006") {
        super(message);
        this.statusCode = statusCode;
        this.name = "ProviderError";
    }
    getStatusCode() {
        return this.statusCode;
    }
}
exports.ProviderError = ProviderError;
