"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const src_1 = require("../src");
describe("Schema construction", () => {
    it("creates fields and exposes their definitions", () => {
        const schema = new src_1.Schema({
            age: { type: Number, required: true, min: 18, max: 120, default: 21 },
            status: {
                type: String,
                enum: ["active", "inactive"],
                minlength: 6,
                maxlength: 8,
                trim: true,
                unique: true,
                nullable: true,
            },
            tags: { type: Array, minItems: 1, maxItems: 3, default: ["alpha"] },
        });
        expect(schema.getFields()).toHaveLength(3);
        const age = schema.getField("age");
        expect(age).not.toBeNull();
        expect(age?.getType()).toBe("NUMBER");
        expect(age?.getRequired()).toBe(true);
        expect(age?.getMin()).toBe(18);
        expect(age?.getMax()).toBe(120);
        expect(age?.getDefault()).toBe(21);
        const status = schema.getField("status");
        expect(status?.getType()).toBe("STRING");
        expect(status?.getEnum()).toEqual(["active", "inactive"]);
        expect(status?.getMinLength()).toBe(6);
        expect(status?.getMaxLength()).toBe(8);
        expect(status?.getTrim()).toBe(true);
        expect(status?.getUnique()).toBe(true);
        expect(status?.getNullable()).toBe(true);
        const tags = schema.getField("tags");
        expect(tags?.getType()).toBe("ARRAY");
        expect(tags?.getNullable()).toBe(false);
        expect(tags?.getMinItems()).toBe(1);
        expect(tags?.getMaxItems()).toBe(3);
        expect(tags?.getDefault()).toEqual(["alpha"]);
    });
    it("returns null when a field is not defined", () => {
        const schema = new src_1.Schema({ name: String });
        expect(schema.getField("missing")).toBeNull();
    });
    it("rejects an empty schema definition", () => {
        expect(() => new src_1.Schema({})).toThrow(src_1.SchemaError);
    });
    it("rejects an invalid field type", () => {
        expect(() => new src_1.Schema({ age: "NOT_A_TYPE" })).toThrow(src_1.SchemaError);
    });
});
