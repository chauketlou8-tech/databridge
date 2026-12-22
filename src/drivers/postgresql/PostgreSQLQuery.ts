import type { Query } from "../../types";
import { BaseQuery } from "../BaseQuery";
import { Pool } from "pg";
import { PostgreSQLDriver } from "./PostgreSQLDriver";
import { getPostgresType } from "./Types";
import { SchemaError } from "../../exceptions";
import { Field } from "../../schema";

export class PostgreSQLQuery extends BaseQuery {
    private connection: Pool;

    constructor(query: Query) {
        super(query);

        const driver  = this.driver as PostgreSQLDriver;
        this.connection = driver.getPool();
    }

    public async run(): Promise<void> {
        switch (this.operation) {
            case "createModel":
                await this.handleCreateModel();
                break;
        }
    }

    private async handleCreateModel() {
        if (await this.tableExists()) {
            throw new SchemaError(`Table "${this.modelName}" already exists`, "D043");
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
                columns = this.addOptions(field, columns);

                columns = columns.trim();
                columns += ++index !== end ? ", " : "";

            }
        }

        const createTableSQL = `create table if not exists "${this.modelName.replace(/"/g, '""')}" (${columns})`;
        console.log(createTableSQL)
        await this.connection.query(createTableSQL);
    }

    private addOptions(field: Field, columns: string): string {
        if (field.getRequired() || !field.getNullable()) {
            columns += "not null "
        }

        if (field.getUnique()) {
            columns += "unique "
        }

        if (field.getMin() || field.getMin() === 0) {
            columns += `check ("${field.getField().replace(/"/g, '""')}" >= ${field.getMin()}) `
        }

        if (field.getMax() || field.getMax() === 0) {
            columns += `check ("${field.getField().replace(/"/g, '""')}" <= ${field.getMax()}) `
        }

        if (field.getMinLength() || field.getMinLength() === 0) {
            columns += `check (length("${field.getField().replace(/"/g, '""')}") >= ${field.getMinLength()}) `
        }

        if (field.getMaxLength() || field.getMaxLength() === 0) {
            columns += `check (length("${field.getField().replace(/"/g, '""')}") <= ${field.getMaxLength()}) `
        }

        if (field.getMinItems() || field.getMinItems() === 0) {
            columns += `check (jsonb_array_length("${field.getField().replace(/"/g, '""')}") >= ${field.getMinItems()}) `
        }

        if (field.getMaxItems() || field.getMaxItems() === 0) {
            columns += `check (jsonb_array_length("${field.getField().replace(/"/g, '""')}") <= ${field.getMaxItems()}) `
        }

        if (field.getEnum() && field.getEnum().length > 0) {
            columns += `check ("${field.getField().replace(/"/g, '""')}" in (${field.getEnum().map(e => `'${String(e).replace(/'/g, "''")}'`).join(", ")})) `
        }

        if (field.getDefault() !== undefined) {
            let type: string | null = field.getType();

            if (field.getDefault() === null) {
                columns += "default null";
                type = null;
            }

            if (type === "STRING" || type === "TEXT" || type === "ENUM" || type === "DATE" || type === "TIME" || type === "TIMESTAMP" || type === "CHAR" || type === "VARCHAR") {
                columns += `default '${String(field.getDefault()).replace(/'/g, "''")}'`;
            }

            else if (type === "NUMBER" || type === "DECIMAL" || type === "BOOLEAN" || type === "INTEGER" || type === "BIGINT" || type === "SMALLINT" || type === "FLOAT" || type === "DOUBLE" || type === "MONEY") {
                columns += `default ${field.getDefault()}`;
            }

            else if (type === "BUFFER") {
                columns += `default '\\x${(field.getDefault() as Buffer).toString("hex")}'::bytea`;
            }

            else if (type === "ARRAY" || type === "OBJECT" || type === "JSONB") {
                columns += `default '${JSON.stringify(field.getDefault()).replace(/'/g, "''")}'::jsonb`;
            }

            else if (type === "JSON") {
                columns += `default '${JSON.stringify(field.getDefault()).replace(/'/g, "''")}'::json`;
            }

            else if (type === "INTERVAL" || type === "INET" || type === "CIDR" || type === "BIT" || type === "UUID") {
                columns += `default '${String(field.getDefault()).replace(/'/g, "''")}'::${type.toLowerCase()}`;
            }
        }

        return columns;
    }

    protected async mapType(type: string): Promise<string> {
        return getPostgresType(type);
    }

    protected async tableExists(): Promise<boolean> {
        const tables = await this.connection.query(`select table_name from information_schema.tables where table_schema = 'public' and table_name = $1`,[this.modelName]);
        return tables.rows && tables.rows.length > 0;
    }
}
