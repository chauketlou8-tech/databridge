"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostgreSQLQuery = void 0;
const BaseQuery_1 = require("../BaseQuery");
const exceptions_1 = require("../../exceptions");
const utils_1 = require("../../utils");
const Types_1 = require("./Types");
class PostgreSQLQuery extends BaseQuery_1.BaseQuery {
    constructor(query) {
        super(query);
        const driver = this.driver;
        this.connection = driver.getPool();
    }
    async run() {
        switch (this.operation) {
            case "createModel":
                await this.handleCreateModel();
                break;
        }
    }
    async handleCreateModel() {
        if (await this.tableExists()) {
            throw new exceptions_1.SchemaError(`Table "${this.modelName}" already exists`, "D043");
        }
        let columns = "";
        let index = 0;
        const end = this.schema.getFields().length;
        for (const field of this.schema.getFields()) {
            if (field._type() === "string" || field._type() === "function") {
                columns += ++index === end ? `"${field.getField().replace(/"/g, '""')}" ${await this.mapType(field.getType())}` : `"${field.getField().replace(/"/g, '""')}" ${await this.mapType(field.getType())}, `;
            }
            else if (field._type() === "object") {
                const addedField = field.getField().replace(/"/g, '""');
                let addedType = await this.mapType(field.getType());
                if (field.getPrecision() || field.getPrecision() === 0) {
                    if (addedType === "decimal" || addedType === "time" || addedType === "timestamp" || addedType === "interval") {
                        if (field.getScale() || field.getScale() === 0) {
                            addedType = `${addedType}(${field.getPrecision()}, ${field.getScale()})`;
                        }
                        else {
                            addedType = `${addedType}(${field.getPrecision()})`;
                        }
                    }
                }
                columns += `"${addedField}" ${addedType} `;
                columns = (0, utils_1.addOptions)(field, columns);
                columns = columns.trim();
                columns += ++index !== end ? ", " : "";
            }
        }
        const createTableSQL = `create table if not exists "${this.modelName.replace(/"/g, '""')}" (${columns})`;
        await this.connection.query(createTableSQL);
    }
    async mapType(type) {
        return (0, Types_1.getPostgresType)(type);
    }
    async tableExists() {
        const tables = await this.connection.query(`select table_name from information_schema.tables where table_schema = 'public' and table_name = $1`, [this.modelName]);
        return tables.rows && tables.rows.length > 0;
    }
}
exports.PostgreSQLQuery = PostgreSQLQuery;
