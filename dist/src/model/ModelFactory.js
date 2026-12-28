"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModelFactory = void 0;
const Model_1 = require("./Model");
class ModelFactory {
    static async createModel(name, schema, driver) {
        const model = new Model_1.Model(name, schema, driver);
        await model.createModel();
        return model;
    }
}
exports.ModelFactory = ModelFactory;
