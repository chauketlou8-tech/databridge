"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Database = void 0;
const model_1 = require("../model");
const exceptions_1 = require("../exceptions");
class Database {
    constructor(driver) {
        this.driver = driver;
        this.driver = driver;
        if (!this.driver.isConnected()) {
            throw new exceptions_1.ConnectionError("Database is not connected", "D015");
        }
    }
    async model(name, schema) {
        return await model_1.ModelFactory.createModel(name, schema, this.driver);
    }
    async close() {
        return await this.driver.disconnect();
    }
    getDriver() {
        return this.driver;
    }
}
exports.Database = Database;
