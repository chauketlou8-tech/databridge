import { Driver } from "../drivers";
import { Schema } from "../schema";
import { Document } from "./Document";
import type { Query } from "../types";
import type { Model as MLD } from "../interfaces";
import { DriverError, ModelError, SchemaError } from "../exceptions";

export class Model implements MLD {
    constructor(private readonly name: string, private readonly schema: Schema, private readonly driver: Driver) {
        this.name = name;
        this.schema = schema;
        this.driver = driver;

        this.validateFields();
        this.validateModelName();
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

    private validateModelName(): void {
        const VALID_IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;

        if (!VALID_IDENTIFIER.test(this.name)) {
            throw new ModelError("Invalid model name", "D056");
        }
    }

    public async createModel(): Promise<void> {
        const query: Query = {
            operation: "createModel",
            model: this
        }

        await this.driver.query(query)
    }

    public async create(data: Record<string, unknown>, options?: {
        returning?: boolean | string[];
    }): Promise<Document | null | void> {
        const query: Query = {
            operation: "create",
            model: this,
            data,
            options
        }

        return await this.driver.query(query);
    }

    public async find(): Promise<Document | Document[] | null> {
        return null;
    }
}
