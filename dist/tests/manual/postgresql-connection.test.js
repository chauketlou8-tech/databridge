"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const src_1 = require("../../src");
async function run() {
    const db = await src_1.DataBridge.connect({
        provider: "postgres",
        port: 3001,
        database: "testdb",
        user: "postgres",
        password: "TemaSecondary0909@",
    });
    console.log(db.getDriver());
    await db.close();
}
void run();
