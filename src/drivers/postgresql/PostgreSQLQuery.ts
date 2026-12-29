import type { Query } from "../../types";
import { BaseQuery } from "../BaseQuery";
import { Pool } from "pg";
import { PostgreSQLDriver } from "./PostgreSQLDriver";
import { SchemaError } from "../../exceptions";
import { addOptions } from "../../utils";
import { getPostgresType } from "./Types";
import { Document } from "../../model";

export class PostgreSQLQuery extends BaseQuery {
    private connection: Pool;

    constructor(query: Query) {
        super(query);

        const driver  = this.driver as PostgreSQLDriver;
        this.connection = driver.getPool();
    }

    public async run(): Promise<Document | null | void> {
        switch (this.operation) {
            case "createModel":
                await this.handleCreateModel();
                break;

            case "create":
                return await this.handleCreate();
        }
    }

    private async handleCreateModel(): Promise<void> {
        if (await this.tableExists()) {
            throw new SchemaError(`Table "${this.modelName}" already exists`, "D043");
        }

        let columns = "";
        let index = 0;
        const end = this.schema.getFields().length;
        const compactPrimaryKeys = this.schema.getPrimaryKeys().length > 1;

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
                columns = addOptions(field, columns, compactPrimaryKeys);

                columns = columns.trim();
                columns += ++index !== end ? ", " : "";
            }
        }

        if (compactPrimaryKeys) {
            columns += ", primary key ("
            let i = 0;
            for (const field of this.schema.getPrimaryKeys()) {
                columns += field.getField().replace(/"/g, '""');
                columns += i ++ === this.schema.getPrimaryKeys().length - 1 ? "" : ", "
            }
            columns += ")"
        }

        let createTableSQL = `create table if not exists "${this.modelName.replace(/"/g, '""')}" (${columns})`;

        if (this.schema.getFields().some(field => field.getIndex())) {
            createTableSQL += ";"
        }

        this.schema.getFields().forEach((field) => {
            if (field.getIndex()) {
                createTableSQL += `\ncreate index idx_${this.modelName.toLowerCase()}_${field.getField()} on "${this.modelName}"(${field.getField()});`
            }
        });
        await this.connection.query(createTableSQL);
    }

    private async handleCreate(): Promise<Document | null | void> {

    }



    protected async mapType(type: string): Promise<string> {
        return getPostgresType(type);
    }

    protected async tableExists(): Promise<boolean> {
        const tables = await this.connection.query(`select table_name from information_schema.tables where table_schema = 'public' and table_name = $1`,[this.modelName]);
        return tables.rows && tables.rows.length > 0;
    }
}
