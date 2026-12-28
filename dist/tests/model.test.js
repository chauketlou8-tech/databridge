"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const src_1 = require("../src");
describe("Database model creation", () => {
    const createDriver = () => ({
        connect: jest.fn().mockResolvedValue(undefined),
        disconnect: jest.fn().mockResolvedValue(undefined),
        isConnected: jest.fn().mockReturnValue(true),
        query: jest.fn().mockResolvedValue(undefined),
    });
    it("creates a model with the supplied name, schema, and driver", async () => {
        const driver = createDriver();
        const database = new src_1.Database(driver);
        const schema = new src_1.Schema({ name: String });
        const model = await database.model("User", schema);
        expect(model).toBeInstanceOf(src_1.Model);
        expect(model.getName()).toBe("User");
        expect(model.getSchema()).toBe(schema);
        expect(model.getDriver()).toBe(driver);
    });
    it("rejects a missing model name with ModelError D055", async () => {
        const database = new src_1.Database(createDriver());
        const schema = new src_1.Schema({ name: String });
        await expect(database.model("", schema)).rejects.toMatchObject({
            name: "ModelError",
            message: "Model name must be a non-empty string",
            statusCode: "D055",
        });
    });
    it("rejects a missing schema with SchemaError D045", async () => {
        const database = new src_1.Database(createDriver());
        await expect(database.model("User", undefined)).rejects.toMatchObject({
            name: "SchemaError",
            message: "Schema is missing or is of wrong type",
            statusCode: "D045",
        });
    });
    it("throws DriverError D021 when a model is constructed without a driver", () => {
        const schema = new src_1.Schema({ name: String });
        try {
            new src_1.Model("User", schema, undefined);
            fail("Expected Model construction to throw DriverError");
        }
        catch (error) {
            expect(error).toBeInstanceOf(src_1.DriverError);
            expect(error.getStatusCode()).toBe("D021");
            expect(error.message).toBe("A connected database driver is required to create a model");
        }
    });
});
