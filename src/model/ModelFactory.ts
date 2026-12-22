import { Model } from "./Model";
import { Schema } from "../schema";
import { Driver } from "../drivers";


export class ModelFactory {
    static async createModel(name: string, schema: Schema, driver: Driver): Promise<Model> {
        const model = new Model(name, schema, driver);
        await model.createModel();
        return model;
    }
}