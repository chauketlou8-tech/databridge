export interface Driver {
    connect(): Promise<void>;
    disconnect(): Promise<void>;
    isConnected(): boolean;
}