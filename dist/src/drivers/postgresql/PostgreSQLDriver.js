"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostgreSQLDriver = void 0;
const Driver_1 = require("../Driver");
const pg_1 = require("pg");
const exceptions_1 = require("../../exceptions");
const PostgreSQLQuery_1 = require("./PostgreSQLQuery");
class PostgreSQLDriver extends Driver_1.Driver {
    constructor(config) {
        super();
        this.config = config;
        this.config = config;
        this.connected = false;
        this.updatePool();
    }
    async connect() {
        if (!this.pool) {
            throw new exceptions_1.DriverError("PostgreSQL connection pool has not been initialized", "D021");
        }
        try {
            await this.pool?.query("select 1");
            this.connected = true;
        }
        catch (error) {
            await this.pool.end();
            const code = error?.code;
            const message = error instanceof Error ? error.message : String(error);
            if (code === "ECONNREFUSED") {
                throw new exceptions_1.ConnectionError(`PostgreSQL connection refused: ${message}`, "D011");
            }
            if (code === "ETIMEDOUT" || message.includes("timeout exceeded")) {
                throw new exceptions_1.ConnectionError(`PostgreSQL connection timed out: ${message}`, "D010");
            }
            if (code === "28P01") {
                throw new exceptions_1.ConnectionError(`PostgreSQL authentication failed: ${message}`, "D016");
            }
            if (code === "3D000") {
                throw new exceptions_1.ConnectionError(`PostgreSQL database was not found: ${message}`, "D016");
            }
            if (code === "ENOTFOUND") {
                throw new exceptions_1.ConnectionError(`PostgreSQL hostname could not be resolved: ${message}`, "D016");
            }
            throw new exceptions_1.ConnectionError(`Failed to connect to PostgreSQL: ${message}`, "D016");
        }
    }
    async disconnect() {
        await this.pool?.end();
        console.log("disconnected...");
        this.connected = false;
    }
    isConnected() {
        if (!this.pool) {
            return false;
        }
        return this.connected;
    }
    async query(query) {
        if (!this.connected) {
            throw new exceptions_1.ConnectionError("PostgreSQL is not connected", "D015");
        }
        const postQuery = new PostgreSQLQuery_1.PostgreSQLQuery(query);
        return await postQuery.run();
    }
    updatePool() {
        const hasConnectionUrl = Boolean(this.config.url?.trim());
        const hasRequiredConnectionFields = Boolean(this.config.database?.trim() && this.config.user?.trim());
        if (!hasConnectionUrl && !hasRequiredConnectionFields) {
            throw new exceptions_1.ProviderError("PostgreSQL connection configuration is incomplete. Provide a connection URL or both database and user.", "D004");
        }
        if (hasConnectionUrl) {
            this.pool = new pg_1.Pool({
                connectionString: this.config.url,
                host: this.config.host ?? "localhost"
            });
        }
        else {
            this.pool = new pg_1.Pool({
                host: this.config.host ?? "localhost",
                port: this.config.port,
                database: this.config.database,
                user: this.config.user,
                password: this.config.password,
            });
        }
    }
    getPool() {
        if (!this.pool) {
            this.pool = new pg_1.Pool({});
        }
        return this.pool;
    }
}
exports.PostgreSQLDriver = PostgreSQLDriver;
