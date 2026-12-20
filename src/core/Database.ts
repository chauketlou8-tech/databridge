import type { Database as DB } from "../interfaces"
import { Model, ModelFactory } from "../model";
import { Schema } from "../schema";
import { Driver } from "../drivers";
import { ConnectionError } from "../exceptions";

export class Database implements DB {

    constructor(private readonly driver: Driver) {
        this.driver = driver;

        if (!this.driver.isConnected()) {
            throw new ConnectionError("Database is not connected", "D015");
        }
    }

    public async model(name: string, schema: Schema): Promise<Model> {
        return ModelFactory.createModel(name, schema, this.driver);
    }

    public async close(): Promise<void> {
        return await this.driver.disconnect();
    }

    getDriver(): Driver {
        return this.driver;
    }
}
