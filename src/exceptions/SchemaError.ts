export class SchemaError extends Error {
    private readonly statusCode: string;

    constructor(message: string, statusCode: string = "D047") {
        super(message);
        this.statusCode = statusCode;
        this.name = "SchemaError";
    }

    getStatusCode(): string {
        return this.statusCode;
    }
}
