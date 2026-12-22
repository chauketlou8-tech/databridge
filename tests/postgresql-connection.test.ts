jest.mock("pg", () => ({
    Pool: jest.fn().mockImplementation(() => ({
        query: jest.fn().mockResolvedValue({ rows: [] }),
        end: jest.fn().mockResolvedValue(undefined),
    })),
}));

import { Pool } from "pg";
import { DataBridge, Schema, SchemaError } from "../src";

type MockPool = {
    query: jest.Mock;
    end: jest.Mock;
};

function getPool(): MockPool {
    return (Pool as unknown as jest.Mock).mock.results[0].value as MockPool;
}

async function connectDatabase() {
    return DataBridge.connect({
        provider: "postgres",
        url: "postgres://localhost:5432/test_db",
    });
}

describe("PostgreSQL connection lifecycle", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("connects successfully and closes the pool", async () => {
        const database = await DataBridge.connect({
            provider: "postgres",
            url: "postgres://localhost:5432/test_db",
        });

        const pool = getPool();

        expect(pool.query).toHaveBeenCalledWith("select 1");

        await database.close();

        expect(pool.end).toHaveBeenCalledTimes(1);
    });

    it("delegates model creation to PostgreSQL and waits for CREATE TABLE", async () => {
        const database = await connectDatabase();
        const pool = getPool();

        const model = await database.model("User", new Schema({
            id: { type: "UUID", required: true },
            name: { type: "VARCHAR", required: true },
            email: { type: "STRING", required: true, unique: true },
            age: { type: "INTEGER", required: true, min: 18, default: 21 },
            amount: { type: "DECIMAL", precision: 8, scale: 2, default: 12.5 },
        }));

        expect(model.getName()).toBe("User");
        expect(pool.query).toHaveBeenCalledTimes(3);
        expect(pool.query.mock.calls[1][0]).toContain("information_schema.tables");
        expect(pool.query.mock.calls[2][0]).toBe(
            'create table if not exists "User" ("id" uuid not null, "name" varchar not null, "email" varchar not null unique, "age" integer not null check ("age" >= 18) default 21, "amount" decimal(8, 2) not null default 12.5)'
        );
    });

    it("generates defaults for the added PostgreSQL types", async () => {
        const database = await connectDatabase();
        const pool = getPool();

        await database.model("TypedDefaults", new Schema({
            integerValue: { type: "INTEGER", default: 1 },
            bigIntegerValue: { type: "BIGINT", default: 1n },
            smallIntegerValue: { type: "SMALLINT", default: 1 },
            floatValue: { type: "FLOAT", default: 1.5 },
            doubleValue: { type: "DOUBLE", default: 1.5 },
            moneyValue: { type: "MONEY", default: 1.5 },
            charValue: { type: "CHAR", default: "a" },
            varcharValue: { type: "VARCHAR", default: "a" },
            jsonbValue: { type: "JSONB", default: { ok: true } },
            intervalValue: { type: "INTERVAL", default: "P2D" },
            inetValue: { type: "INET", default: "192.168.1.10/24" },
            cidrValue: { type: "CIDR", default: "192.168.1.0/24" },
            bitValue: { type: "BIT", default: "101" },
        }));

        const createTableSQL = pool.query.mock.calls[2][0] as string;
        expect(createTableSQL).toContain('"integerValue" integer not null default 1');
        expect(createTableSQL).toContain('"bigIntegerValue" bigint not null default 1');
        expect(createTableSQL).toContain('"smallIntegerValue" smallint not null default 1');
        expect(createTableSQL).toContain('"floatValue" real not null default 1.5');
        expect(createTableSQL).toContain('"doubleValue" double precision not null default 1.5');
        expect(createTableSQL).toContain('"moneyValue" money not null default 1.5');
        expect(createTableSQL).toContain("\"charValue\" char not null default 'a'");
        expect(createTableSQL).toContain("\"varcharValue\" varchar not null default 'a'");
        expect(createTableSQL).toContain(`\"jsonbValue\" jsonb not null default '{\"ok\":true}'::jsonb`);
        expect(createTableSQL).toContain(`\"intervalValue\" interval not null default 'P2D'::interval`);
        expect(createTableSQL).toContain(`\"inetValue\" inet not null default '192.168.1.10/24'::inet`);
        expect(createTableSQL).toContain(`\"cidrValue\" cidr not null default '192.168.1.0/24'::cidr`);
        expect(createTableSQL).toContain(`\"bitValue\" bit not null default '101'::bit`);
    });

    it("rejects model creation when the table already exists", async () => {
        const database = await connectDatabase();
        const pool = getPool();
        pool.query.mockResolvedValueOnce({ rows: [{ "?column?": 1 }] });
        pool.query.mockResolvedValueOnce({ rows: [{ table_name: "User" }] });

        await expect(database.model("User", new Schema({ id: "UUID" }))).rejects.toBeInstanceOf(SchemaError);
        expect(pool.query).toHaveBeenCalledTimes(2);
    });

    it("propagates PostgreSQL CREATE TABLE failures from model creation", async () => {
        const database = await connectDatabase();
        const pool = getPool();
        const failure = new Error("permission denied");
        pool.query.mockImplementation((sql: string) => {
            if (sql.startsWith("create table")) return Promise.reject(failure);
            return Promise.resolve({ rows: [] });
        });

        await expect(database.model("User", new Schema({ id: "UUID" }))).rejects.toBe(failure);
    });
});
