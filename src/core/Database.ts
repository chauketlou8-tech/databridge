import type { DB } from "../interfaces"
import { Model } from "../model";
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

    model(name: string, Schema: Schema): Promise<Model> {
        throw new Error("Method not implemented.");
    }

    public async close(): Promise<void> {
        return await this.driver.disconnect();
    }

    getDriver(): Driver {
        return this.driver;
    }
}
