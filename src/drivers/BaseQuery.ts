import type { Query as QueryInterface } from "../interfaces";
import type { Query } from "../types";
import {Document, Model} from "../model";
import { QueryError, ModelError } from "../exceptions";
import { Driver } from "./Driver";
import { Schema } from "../schema";

export abstract class BaseQuery implements QueryInterface {
    protected readonly query: Query;
    protected readonly operation: string;
    protected readonly model: Model;

    protected  driver: Driver;
    protected readonly schema: Schema;
    protected readonly modelName: string;

    protected constructor(query: Query) {
        this.validateFields(query);

        this.query = query;
        this.operation = this.query.operation;
        this.model = this.query.model;

        this.driver = this.model.getDriver();
        this.schema = this.model.getSchema();
        this.modelName = this.model.getName();
    }

    private validateFields(query: Query): void {
        if (!query) {
            throw new QueryError("Query is Missing", "D035");
        }

        if (!query.operation) {
            throw new QueryError("Query operation is Missing", "D030");
        }

        if (!query.model) {
            throw new ModelError("Query model is Missing", "D050");
        }
    }

    protected abstract run(): Promise<Document | null | void>;
    protected abstract tableExists(): Promise<boolean>;
}
