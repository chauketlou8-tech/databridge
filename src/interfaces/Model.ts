import { Schema } from "../schema";
import { Driver } from "./Driver";
import { Document } from "../model";

export interface Model {
    getName(): string;
    getSchema(): Schema;
    getDriver(): Driver;
    create(data: Record<string, unknown>, options?: {
        returning?: boolean | string[];
    }): Promise<Document | null | void>;
    find(): Promise<Document | Document[] | null>;
}