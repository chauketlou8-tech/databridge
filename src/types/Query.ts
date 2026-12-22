import { Schema } from "../schema";
import { Model } from "../model";

export type Query = {
    operation: string;
    model: Model;
    type?: string;
    data?: {
        name?: string;
        where?: any;
        data?: Record<string, unknown>;
        Schema?: Schema;
        [key: string]: any;
    };
};