jest.mock("pg", () => ({
    Pool: jest.fn().mockImplementation(() => ({
        query: jest.fn().mockResolvedValue({ rows: [{ "?column?": 1 }] }),
        end: jest.fn().mockResolvedValue(undefined),
    })),
}));

import { Pool } from "pg";
import { Databridge } from "../src";

describe("PostgreSQL connection lifecycle", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("connects successfully and closes the pool", async () => {
        const database = await Databridge.connect({
            provider: "postgres",
            url: "postgres://localhost:5432/test_db",
        });

        const pool = (Pool as unknown as jest.Mock).mock.results[0].value as {
            query: jest.Mock;
            end: jest.Mock;
        };

        expect(pool.query).toHaveBeenCalledWith("select 1");

        await database.close();

        expect(pool.end).toHaveBeenCalledTimes(1);
    });
});
