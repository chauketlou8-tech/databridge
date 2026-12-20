import { Field } from "./Field";
import { SchemaError } from "../exceptions";

export class Schema {
    private readonly fields: Field[];

    constructor(private readonly definition: Record<string, unknown>) {
        this.definition = definition;
        this.fields = [];

        this.init();
    }

    private init() {
        if (!this.definition || typeof this.definition !== "object" || !(Object.entries(this.definition).length) || Array.isArray(this.definition)) {
            throw new SchemaError("Schema definition is invalid or malformed", "D040");
        }

        for (const [field, type] of Object.entries(this.definition)) {
            this.fields.push(new Field(field, type));
        }
    }

    public getFields(): Field[] {
        return [...this.fields];
    }

    public getField(name: string): Field | null {
        const field = this.fields.find(field => field.getField() === name);
        return field ?? null;
    }
}
