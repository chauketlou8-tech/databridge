import { Driver } from "../drivers";
import { Schema } from "../schema";
import { DriverError, ModelError, SchemaError } from "../exceptions";

export class Model {
    constructor(private readonly name: string, private readonly schema: Schema, private readonly driver: Driver) {
        this.name = name;
        this.schema = schema;
        this.driver = driver;

        this.validateFields();
    }

    public getName(): string {
        return this.name;
    }

    public getSchema(): Schema {
        return this.schema;
    }

    public getDriver(): Driver {
        return this.driver;
    }

    private validateFields(): void {
        if (!this.name) {
            throw new ModelError("Model name must be a non-empty string", "D055");
        }

        if (!this.schema) {
            throw new SchemaError("Schema is missing or is of wrong type", "D045");
        }

        if (!this.driver) {
            throw new DriverError("A connected database driver is required to create a model", "D021");
        }
    }
}
