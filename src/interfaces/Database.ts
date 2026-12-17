import { Schema } from "../schema"
import { Model } from "../model"

export interface Database {
    model(name: string, Schema: Schema): Promise<Model>;
    close(): Promise<void>;
}