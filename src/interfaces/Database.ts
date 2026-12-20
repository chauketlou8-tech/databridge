import { Schema } from "../schema"
import { Model } from "../model"

export interface Database {
    model(name: string, schema: Schema): Promise<Model>;
    close(): Promise<void>;
}