"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryError = void 0;
class QueryError extends Error {
    constructor(message, statusCode = "D036") {
        super(message);
        this.statusCode = statusCode;
        this.name = "QueryError";
    }
    getStatusCode() {
        return this.statusCode;
    }
}
exports.QueryError = QueryError;
