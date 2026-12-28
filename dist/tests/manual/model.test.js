"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const src_1 = require("../../src");
async function run() {
    try {
        const db = await src_1.DataBridge.connect({
            provider: "postgres",
            url: "postgresql://postgres:TemaSecondary0909%40@localhost:3001/testdb"
        });
        const userSchema = new src_1.Schema({
            id: src_1.Types.uuid,
            name: String,
            score: Number,
            active: Boolean,
            birthDate: Date,
            settings: Object,
            tags: Array,
            avatar: Buffer,
            preferredLoginTime: "TIME",
            profile: "JSON",
            permissions: "BIT",
            displayName: {
                type: src_1.Types.STRING,
                required: true,
                trim: true,
                lowercase: true,
                minlength: 5,
                maxlength: 20,
                default: "alice",
            },
            email: {
                type: "VARCHAR",
                required: true,
                unique: true,
                maxlength: 254,
                default: "alice@example.com",
            },
            password: {
                type: src_1.Types.STRING,
                required: true,
                trim: true,
                uppercase: true,
                minlength: 8,
                default: "PASSWORD",
            },
            middleInitial: {
                type: "CHAR",
                default: "Q",
            },
            age: {
                type: "INTEGER",
                required: true,
                min: 18,
                max: 120,
                nullable: false,
                default: 30,
            },
            balance: {
                type: src_1.Types.DECIMAL,
                precision: 10,
                scale: 2,
                min: 0,
                default: 125.5,
            },
            bio: {
                type: src_1.Types.TEXT,
                minlength: 1,
                maxlength: 500,
                nullable: true,
            },
            accountState: {
                type: "ENUM",
                enum: ["active", "inactive"],
                default: "active",
            },
            createdAt: {
                type: "TIMESTAMP",
                precision: 3,
            },
            isAdminFlag: {
                type: "BIT",
                default: "1",
            },
            emailVerified: {
                type: Boolean,
                default: false,
            },
            preferences: {
                type: "JSONB",
                default: { notifications: true },
            },
            visits: {
                type: src_1.Types.bigint,
                default: 12n,
            },
            failedLoginAttempts: {
                type: "SMALLINT",
                default: 2,
            },
            engagementScore: {
                type: "FLOAT",
                default: 4.5,
            },
            riskScore: {
                type: "DOUBLE",
                default: 4.75,
            },
            creditLimit: {
                type: "MONEY",
                default: 100,
            },
            sessionLength: {
                type: "INTERVAL",
                default: "P2D",
            },
            lastIpAddress: {
                type: "INET",
                default: "192.168.1.10/24",
            },
            officeNetwork: {
                type: "CIDR",
                default: "192.168.1.0/24",
            },
            tagList: {
                type: src_1.Types.ARRAY,
                minItems: 1,
                maxItems: 5,
                default: ["admin"],
            },
            avatarData: {
                type: Buffer,
                default: Buffer.from("avatar"),
            },
        });
        const userModel = await db.model("User", userSchema);
        console.log(db);
        console.log(userSchema);
        console.log(userModel);
        const driver = db.getDriver();
        const schema = new src_1.Schema({ name: String });
        const nameErrorModel = new src_1.Model("", schema, driver);
        console.log(nameErrorModel);
        const schemaErrorModel = new src_1.Model("schemaErrorModel", undefined, driver);
        console.log(schemaErrorModel);
        const driverErrorModel = new src_1.Model("driverErrorModel", schema, undefined);
        console.log(driverErrorModel);
        const someSchema = new src_1.Schema({
            id: {
                type: src_1.Types.INT,
                primaryKey: true,
                autoIncrement: true
            },
            user_id: {
                type: src_1.Types.UUID,
                references: {
                    model: userModel,
                    field: "id"
                }
            }
        });
    }
    catch (error) {
        if (error instanceof src_1.SchemaError || error instanceof src_1.DriverError || error instanceof src_1.ModelError) {
            console.log(error.getStatusCode(), error.message, error.name);
        }
    }
}
void run();
