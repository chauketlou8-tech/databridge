import type { Driver as DRV } from "../interfaces";
import type { Query } from "../types";

export abstract class Driver implements DRV {
    public abstract connect(): Promise<void>;
    public abstract disconnect(): Promise<void>;
    public abstract isConnected(): boolean;
    public abstract query(query: Query): Promise<void>;
}