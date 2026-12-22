import { Query } from "../types";

export interface Driver {
    connect(): Promise<void>;
    disconnect(): Promise<void>;
    isConnected(): boolean;
    query(query: Query): Promise<void>;
}