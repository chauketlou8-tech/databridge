import { Query } from "../types";
import { Document } from "../model";

export interface Driver {
    connect(): Promise<void>;
    disconnect(): Promise<void>;
    isConnected(): boolean;
    query(query: Query): Promise<Document | null | void>;
}