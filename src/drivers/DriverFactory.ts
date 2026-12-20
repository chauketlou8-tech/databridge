import { Config } from "../types";
import { Driver } from "./Driver";

import { ProviderError } from "../exceptions";
import { PostgreSQLDriver } from "./postgresql";

export class DriverFactory {
    public static createDriver(config: Config): Driver {
        const provider = config.provider;

        if (!DriverFactory.isProviderSupported(provider)) {
            throw new ProviderError(`Provider "${provider}" is not supported`, "D005");
        }

        let driver: Driver;

        switch (config.provider) {
            case "postgres":
                driver = new PostgreSQLDriver(config);
                break;

            default:
                throw new ProviderError("There was an error with the provider.", "D006");
        }

        return driver;
    }

    private static isProviderSupported(provider: string | undefined): boolean {
        if (!provider) return false;
        const supportedProviders = ["postgres", "mysql", "mariadb", "mongodb", "sqlite", "couchdb"];
        return supportedProviders.includes(provider);
    }

}