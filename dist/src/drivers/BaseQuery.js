"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseQuery = void 0;
const exceptions_1 = require("../exceptions");
class BaseQuery {
    constructor(query) {
        this.validateFields(query);
        this.query = query;
        this.operation = this.query.operation;
        this.model = this.query.model;
        this.driver = this.model.getDriver();
        this.schema = this.model.getSchema();
        this.modelName = this.model.getName();
    }
    validateFields(query) {
        if (!query) {
            throw new exceptions_1.QueryError("Query is Missing", "D035");
        }
        if (!query.operation) {
            throw new exceptions_1.QueryError("Query operation is Missing", "D030");
        }
        if (!query.model) {
            throw new exceptions_1.ModelError("Query model is Missing", "D050");
        }
    }
}
exports.BaseQuery = BaseQuery;
