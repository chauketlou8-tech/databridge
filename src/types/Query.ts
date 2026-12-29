import { Schema } from "../schema";
import { Model } from "../model";

export type Query = {
    operation: string;
    model: Model;
    data?: Record<string, unknown>,
    options?: Record<string, unknown>
};