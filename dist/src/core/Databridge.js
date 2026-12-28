"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Databridge = void 0;
const Database_1 = require("./Database");
const exceptions_1 = require("../exceptions");
const drivers_1 = require("../drivers");
class Databridge {
    static async connect(config) {
        if (!config.provider) {
            throw new exceptions_1.ProviderError("No database provider was specified.", "D001");
        }
        const driver = drivers_1.DriverFactory.createDriver(config);
        await driver.connect();
        return new Database_1.Database(driver);
    }
}
exports.Databridge = Databridge;
