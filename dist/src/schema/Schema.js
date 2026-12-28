"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Schema = void 0;
const Field_1 = require("./Field");
const exceptions_1 = require("../exceptions");
class Schema {
    constructor(definition) {
        this.definition = definition;
        this.definition = definition;
        this.fields = [];
        this.init();
    }
    init() {
        if (!this.definition || typeof this.definition !== "object" || !(Object.entries(this.definition).length) || Array.isArray(this.definition)) {
            throw new exceptions_1.SchemaError("Schema definition is invalid or malformed", "D040");
        }
        for (const [field, type] of Object.entries(this.definition)) {
            this.fields.push(new Field_1.Field(field, type));
        }
    }
    getFields() {
        return [...this.fields];
    }
    getField(name) {
        const field = this.fields.find(field => field.getField() === name);
        return field ?? null;
    }
}
exports.Schema = Schema;
