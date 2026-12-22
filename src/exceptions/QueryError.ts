export class QueryError extends Error {
    private readonly statusCode: string;

    constructor(message: string, statusCode: string = "D036") {
        super(message);
        this.statusCode = statusCode;
        this.name = "QueryError";
    }

    getStatusCode(): string {
        return this.statusCode;
    }
}
