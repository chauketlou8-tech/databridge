import type { Driver as DRV } from "../interfaces";

export abstract class Driver implements DRV {
    public abstract connect(): Promise<void>;
    public abstract disconnect(): Promise<void>;
    public abstract isConnected(): boolean;
}