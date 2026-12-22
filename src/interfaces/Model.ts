import { Schema } from "../schema";
import { Driver } from "./Driver";

export interface Model {
    getName(): string;
    getSchema(): Schema;
    getDriver(): Driver;
}