"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Model = void 0;
const exceptions_1 = require("../exceptions");
class Model {
    constructor(name, schema, driver) {
        this.name = name;
        this.schema = schema;
        this.driver = driver;
        this.name = name;
        this.schema = schema;
        this.driver = driver;
        this.validateFields();
        this.validateModelName();
    }
    getName() {
        return this.name;
    }
    getSchema() {
        return this.schema;
    }
    getDriver() {
        return this.driver;
    }
    validateFields() {
        if (!this.name) {
            throw new exceptions_1.ModelError("Model name must be a non-empty string", "D055");
        }
        if (!this.schema) {
            throw new exceptions_1.SchemaError("Schema is missing or is of wrong type", "D045");
        }
        if (!this.driver) {
            throw new exceptions_1.DriverError("A connected database driver is required to create a model", "D021");
        }
    }
    validateModelName() {
        const VALID_IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;
        if (!VALID_IDENTIFIER.test(this.name)) {
            throw new exceptions_1.ModelError("Invalid model name", "D056");
        }
    }
    async createModel() {
        const query = {
            operation: "createModel",
            model: this
        };
        await this.driver.query(query);
    }
    async find() {
        return null;
    }
}
exports.Model = Model;
