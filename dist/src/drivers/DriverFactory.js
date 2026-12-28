"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DriverFactory = void 0;
const exceptions_1 = require("../exceptions");
const postgresql_1 = require("./postgresql");
class DriverFactory {
    static createDriver(config) {
        const provider = config.provider;
        if (!DriverFactory.isProviderSupported(provider)) {
            throw new exceptions_1.ProviderError(`Provider "${provider}" is not supported`, "D005");
        }
        let driver;
        switch (config.provider) {
            case "postgres":
                driver = new postgresql_1.PostgreSQLDriver(config);
                break;
            default:
                throw new exceptions_1.ProviderError("There was an error with the provider.", "D006");
        }
        return driver;
    }
    static isProviderSupported(provider) {
        if (!provider)
            return false;
        const supportedProviders = ["postgres", "mysql", "mariadb", "mongodb", "sqlite", "couchdb"];
        return supportedProviders.includes(provider);
    }
}
exports.DriverFactory = DriverFactory;
