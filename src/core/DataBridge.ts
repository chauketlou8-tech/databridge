import { Database } from "./Database";
import type { Config } from "../types";
import { ProviderError } from "../exceptions";
import { DriverFactory } from "../drivers";

export class Databridge {
    public static async connect(config: Config): Promise<Database> {
        if (!config.provider) {
            throw new ProviderError("No database provider was specified.","D001");
        }

        const driver = DriverFactory.createDriver(config);
        await driver.connect();

        return new Database(driver);
    }
}