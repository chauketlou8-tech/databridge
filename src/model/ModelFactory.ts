import { Model } from "./Model";
import { Schema } from "../schema";
import { Driver } from "../drivers";


export class ModelFactory {
    static createModel(name: string, schema: Schema, driver: Driver): Model {
        return new Model(name, schema, driver);
    }
}