import { Schema } from "../schema";
import { Driver } from "./Driver";
import { Document } from "../model";

export interface Model {
    getName(): string;
    getSchema(): Schema;
    getDriver(): Driver;
    find(): Promise<Document | Document[] | null>;
}