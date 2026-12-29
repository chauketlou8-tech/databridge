import { Driver } from "../Driver";
import { Config, Query } from "../../types";
import { Pool } from "pg"
import { ConnectionError, DriverError, ProviderError } from "../../exceptions";
import { PostgreSQLQuery } from "./PostgreSQLQuery";
import { Document } from "../../model";

export class PostgreSQLDriver extends Driver {
    private pool: Pool | undefined;
    private connected: boolean;

    constructor(private config: Config) {
        super();
        this.config = config;
        this.connected = false;
        this.updatePool();
    }

    public async connect(): Promise<void> {
        if (!this.pool) {
            throw new DriverError("PostgreSQL connection pool has not been initialized", "D021");
        }

        try {
            await this.pool?.query("select 1");
            this.connected = true;
        }

        catch (error) {
            await this.pool.end();

            const code = (error as NodeJS.ErrnoException | undefined)?.code;
            const message = error instanceof Error ? error.message : String(error);

            if (code === "ECONNREFUSED") {
                throw new ConnectionError(`PostgreSQL connection refused: ${message}`, "D011");
            }

            if (code === "ETIMEDOUT" || message.includes("timeout exceeded")) {
                throw new ConnectionError(`PostgreSQL connection timed out: ${message}`, "D010");
            }

            if (code === "28P01") {
                throw new ConnectionError(`PostgreSQL authentication failed: ${message}`, "D016");
            }

            if (code === "3D000") {
                throw new ConnectionError(`PostgreSQL database was not found: ${message}`, "D016");
            }

            if (code === "ENOTFOUND") {
                throw new ConnectionError(`PostgreSQL hostname could not be resolved: ${message}`, "D016");
            }

            throw new ConnectionError(`Failed to connect to PostgreSQL: ${message}`, "D016");
        }
    }

    public async disconnect(): Promise<void> {
        await this.pool?.end();
        console.log("disconnected...");
        this.connected = false;
    }

    public isConnected(): boolean {
        if (!this.pool) {
            return false;
        }

        return this.connected;
    }

    public async query(query: Query): Promise<Document | null | void> {
        if (!this.connected) {
            throw new ConnectionError("PostgreSQL is not connected", "D015");
        }

        const postQuery = new PostgreSQLQuery(query);
        return await postQuery.run();
    }

    private updatePool(): void {
        const hasConnectionUrl = Boolean(this.config.url?.trim());

        const hasRequiredConnectionFields = Boolean(
            this.config.database?.trim() && this.config.user?.trim()
        );

        if (!hasConnectionUrl && !hasRequiredConnectionFields) {
            throw new ProviderError("PostgreSQL connection configuration is incomplete. Provide a connection URL or both database and user.", "D004");
        }

        if (hasConnectionUrl) {
            this.pool = new Pool({
                connectionString: this.config.url,
                host: this.config.host ?? "localhost"
            });
        }

        else {
            this.pool = new Pool({
                host: this.config.host ?? "localhost",
                port: this.config.port,
                database: this.config.database,
                user: this.config.user,
                password: this.config.password,
            });
        }
    }

    public getPool(): Pool  {
        if (!this.pool) {
            this.pool = new Pool({});
        }
        return this.pool;
    }
}
