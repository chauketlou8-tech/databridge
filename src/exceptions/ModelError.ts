export class ModelError extends Error {
    private readonly statusCode: string;

    constructor(message: string, statusCode: string = "D056") {
        super(message);
        this.statusCode = statusCode;
        this.name = "ModelError";
    }

    getStatusCode(): string {
        return this.statusCode;
    }
}
