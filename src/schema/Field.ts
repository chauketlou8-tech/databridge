import { matchesType, normaliseType } from "../utils";
import { DataType } from "./Types";
import { SchemaError } from "../exceptions";
import { Types } from "../enums";

export class Field {
    private required: boolean;
    private trim: boolean;
    private unique: boolean;
    private nullable: boolean;

    private min: number | undefined;
    private max: number | undefined;

    private minLength: number | undefined;
    private maxLength: number | undefined;

    private minItems: number | undefined;
    private maxItems: number | undefined;

    private enum: unknown[];
    private default: unknown;

    private readonly type: DataType;

    constructor(private readonly field: string, type: unknown) {
        this.field = field;
        this.type = this.validateType(type);

        this.required = false;
        this.trim = false;
        this.unique = false;
        this.nullable = false;

        this.min = undefined;
        this.max = undefined;

        this.minLength = undefined;
        this.maxLength = undefined;

        this.minItems = undefined;
        this.maxItems = undefined;

        this.default = undefined;
        this.enum = [];

        this.updateOptions(type);
    }

    private validateType(type: unknown): DataType {
        try {
            if (type && typeof type === "object") {
                const definition = type as Record<string, unknown>;

                if (!Object.prototype.hasOwnProperty.call(definition, "type")) {
                    throw new SchemaError(
                        `Field definition for "${this.field}" is missing a type`,
                        "D040"
                    );
                }

                type = definition.type;
            }

            return normaliseType(type) as DataType;
        }

        catch (error) {
            if (error instanceof SchemaError) {
                throw error;
            }

            throw new SchemaError(
                `Could not normalize the type for field "${this.field}": ${error instanceof Error ? error.message : String(error)}`,
                "D047"
            );
        }
    }

    private updateOptions(type: unknown): void {
        if (type && typeof type === "object") {
            const definition = type as Record<string, unknown>;
            const hasOption = (name: string): boolean => Object.prototype.hasOwnProperty.call(definition, name);

            if (hasOption("required")) {
                const required = definition.required;

                if (typeof required !== "boolean") {
                    throw new SchemaError(
                        `The required option for field "${this.field}" must be a boolean`,
                        "D040"
                    );
                }

                this.required = required;
            }

            if (hasOption("trim")) {
                const trim = definition.trim;

                if (typeof trim !== "boolean") {
                    throw new SchemaError(
                        `The trim option for field "${this.field}" must be a boolean`,
                        "D040"
                    )
                }

                if (this.type !== Types.TEXT && this.type !== Types.STRING && this.type !== Types.ENUM) {
                    throw new SchemaError(
                        `The trim option for field "${this.field}" is only valid for STRING, TEXT, or ENUM fields; this field is type "${this.type}"`,
                        "D040"
                    )
                }

                this.trim = trim;
            }

            if (hasOption("unique")) {
                const unique = definition.unique;

                if (typeof unique !== "boolean") {
                    throw new SchemaError(
                        `The unique option for field "${this.field}" must be a boolean`,
                        "D040"
                    )
                }

                this.unique = unique;
            }

            if (hasOption("nullable")) {
                const nullable = definition.nullable;

                if (typeof nullable !== "boolean") {
                    throw new SchemaError(
                        `The nullable option for field "${this.field}" must be a boolean`,
                        "D040"
                    )
                }

                this.nullable = nullable;
            }

            let min: number | undefined;
            if (hasOption("min")) {
                const minOption = definition.min;

                if (typeof minOption !== "number" || !Number.isFinite(minOption)) {
                    throw new SchemaError(
                        `The min option for field "${this.field}" must be a finite number`,
                        "D040"
                    );
                }

                if (this.type !== "NUMBER" && this.type !== "DECIMAL") {
                    throw new SchemaError(
                        `The min option for field "${this.field}" is only valid for NUMBER or DECIMAL fields; this field is type "${this.type}"`,
                        "D040"
                    )
                }

                min = minOption;
                this.min = minOption;
            }

            let max: number | undefined;
            if (hasOption("max")) {
                const maxOption = definition.max;

                if (typeof maxOption !== "number" || !Number.isFinite(maxOption)) {
                    throw new SchemaError(
                        `The max option for field "${this.field}" must be a finite number`,
                        "D040"
                    );
                }

                if (this.type !== "NUMBER" && this.type !== "DECIMAL") {
                    throw new SchemaError(
                        `The max option for field "${this.field}" is only valid for NUMBER or DECIMAL fields; this field is type "${this.type}"`,
                        "D040"
                    )
                }

                max = maxOption;
                this.max = maxOption;

                if (min !== undefined && min > maxOption) {
                    throw new SchemaError(
                        `The min option cannot be greater than max for field "${this.field}"`,
                        "D040"
                    );
                }
            }

            let minLength: number | undefined;
            if (hasOption("minLength")) {
                const minLengthOption = definition.minLength;

                if (typeof minLengthOption !== "number" || !Number.isInteger(minLengthOption) || minLengthOption < 0) {
                    throw new SchemaError(
                        `The minLength option for field "${this.field}" must be a non-negative integer`,
                        "D040"
                    )
                }

                if (this.type !== "STRING" && this.type !== "TEXT" && this.type !== "ENUM") {
                    throw new SchemaError(
                        `The minLength option for field "${this.field}" is only valid for STRING, TEXT, or ENUM fields; this field is type "${this.type}"`,
                        "D040"
                    )
                }

                minLength = minLengthOption;
                this.minLength = minLengthOption;
            }

            let maxLength: number | undefined;
            if (hasOption("maxLength")) {
                const maxLengthOption = definition.maxLength;

                if (typeof maxLengthOption !== "number" || !Number.isInteger(maxLengthOption) || maxLengthOption < 0) {
                    throw new SchemaError(
                        `The maxLength option for field "${this.field}" must be a non-negative integer`,
                        "D040"
                    )
                }

                if (this.type !== "STRING" && this.type !== "TEXT" && this.type !== "ENUM") {
                    throw new SchemaError(
                        `The maxLength option for field "${this.field}" is only valid for STRING, TEXT, or ENUM fields; this field is type "${this.type}"`,
                        "D040"
                    )
                }

                maxLength = maxLengthOption;
                this.maxLength = maxLengthOption;

                if (minLength !== undefined && minLength > maxLengthOption) {
                    throw new SchemaError(
                        `The minLength option cannot be greater than maxLength for field "${this.field}"`,
                        "D040"
                    );
                }
            }

            let minItems: number | undefined;
            if (hasOption("minItems")) {
                const minItemsOption = definition.minItems;

                if (typeof minItemsOption !== "number" || !Number.isInteger(minItemsOption) || minItemsOption < 0) {
                    throw new SchemaError(
                        `The minItems option for field "${this.field}" must be a non-negative integer`,
                        "D040"
                    )
                }

                if (this.type !== "ARRAY") {
                    throw new SchemaError(
                        `The minItems option for field "${this.field}" is only valid for ARRAY fields; this field is type "${this.type}"`,
                        "D040"
                    )
                }

                minItems = minItemsOption;
                this.minItems = minItemsOption;
            }

            let maxItems: number | undefined;
            if (hasOption("maxItems")) {
                const maxItemsOption = definition.maxItems;

                if (typeof maxItemsOption !== "number" || !Number.isInteger(maxItemsOption) || maxItemsOption < 0) {
                    throw new SchemaError(
                        `The maxItems option for field "${this.field}" must be a non-negative integer`,
                        "D040"
                    )
                }

                if (this.type !== "ARRAY") {
                    throw new SchemaError(
                        `The maxItems option for field "${this.field}" is only valid for ARRAY fields; this field is type "${this.type}"`,
                        "D040"
                    )
                }

                maxItems = maxItemsOption;
                this.maxItems = maxItemsOption;

                if (minItems !== undefined && minItems > maxItemsOption) {
                    throw new SchemaError(
                        `The minItems option cannot be greater than maxItems for field "${this.field}"`,
                        "D040"
                    );
                }
            }

            let en: unknown[] | undefined;
            if (hasOption("enum")) {
                const enumOption = definition.enum;

                if (!Array.isArray(enumOption)) {
                    throw new SchemaError(
                        `The enum option for "${this.field}" must be an array`,
                        "D040"
                    )
                }

                if (enumOption.length === 0) {
                    throw new SchemaError(
                        `The enum option for "${this.field}" cannot be empty`,
                        "D040"
                    )
                }


                if (enumOption.some(val => !matchesType(this.type, val))) {
                    throw new SchemaError(
                        `Every value in the enum option for field "${this.field}" must match its declared type "${this.type}"`,
                        "D040"
                    )
                }

                en = [...enumOption];
                this.enum = en;
            }

            if (hasOption("default")) {
                const defaultValue = definition.default;

                if (!this.nullable) {
                    if (defaultValue === null) {
                        throw new SchemaError(
                            `The default value for field "${this.field}" cannot be null when nullable is false`,
                            "D040"
                        )
                    }
                }

                if (!matchesType(this.type, defaultValue) && defaultValue !== null && defaultValue !== undefined) {
                    throw new SchemaError(
                        `The default value for field "${this.field}" must match its declared type "${this.type}"`,
                        "D040"
                    )
                }

                if (min !== undefined && typeof defaultValue === "number") {
                    if (defaultValue < min) {
                        throw new SchemaError(
                            `The default value for field "${this.field}" cannot be less than the min value ${min}`,
                            "D040"
                        );
                    }
                }

                if (max !== undefined && typeof defaultValue === "number") {
                    if (defaultValue > max) {
                        throw new SchemaError(
                            `The default value for field "${this.field}" cannot be greater than the max value ${max}`,
                            "D040"
                        );
                    }
                }

                if (en !== undefined) {
                    if (defaultValue !== null && !en.includes(defaultValue)) {
                        throw new SchemaError(
                            `The default value for field "${this.field}" must be one of the configured enum values`,
                            "D040"
                        );
                    }
                }

                if (minLength !== undefined && typeof defaultValue === "string" && defaultValue.length < minLength) {
                    throw new SchemaError(
                        `The default value for field "${this.field}" is shorter than minLength ${minLength}`,
                        "D040"
                    );
                }

                if (maxLength !== undefined && typeof defaultValue === "string" && defaultValue.length > maxLength) {
                    throw new SchemaError(
                        `The default value for field "${this.field}" is longer than maxLength ${maxLength}`,
                        "D040"
                    );
                }

                if (minItems !== undefined && Array.isArray(defaultValue) && defaultValue.length < minItems) {
                    throw new SchemaError(
                        `The default value for field "${this.field}" has fewer than minItems ${minItems}`,
                        "D040"
                    );
                }

                if (maxItems !== undefined && Array.isArray(defaultValue) && defaultValue.length > maxItems) {
                    throw new SchemaError(
                        `The default value for field "${this.field}" has more than maxItems ${maxItems}`,
                        "D040"
                    );
                }

                this.default = this.copyValue(defaultValue);
            }

            const allowedOptions = ["type", "required", "min", "max", "minLength", "maxLength", "minItems", "maxItems", "enum", "default", "trim", "unique", "nullable"];
            const unknownOption = Object.keys(definition).find(key => !allowedOptions.includes(key));

            if (unknownOption) {
                throw new SchemaError(
                    `Unknown option "${unknownOption}" in field definition for "${this.field}". Allowed options are: ${allowedOptions.join(", ")}.`,
                    "D040"
                )
            }
        }
    }

    public getRequired(): boolean {
        return this.required;
    }

    public getTrim(): boolean {
        return this.trim;
    }

    public getUnique(): boolean {
        return this.unique;
    }

    public getNullable(): boolean {
        return this.nullable;
    }

    public getMin(): number | undefined {
        return this.min;
    }

    public getMax(): number | undefined {
        return this.max;
    }

    public getMinLength(): number | undefined {
        return this.minLength;
    }

    public getMaxLength(): number | undefined {
        return this.maxLength;
    }

    public getMinItems(): number | undefined {
        return this.minItems;
    }

    public getMaxItems(): number | undefined {
        return this.maxItems;
    }

    public getEnum(): unknown[] {
        return [...this.enum];
    }

    public getField(): string {
        return this.field;
    }

    public getType(): DataType {
        return this.type;
    }

    public getDefault(): unknown {
        return this.copyValue(this.default);
    }

    private copyValue(value: unknown): unknown {
        if (value === null || typeof value !== "object") {
            return value;
        }

        if (Buffer.isBuffer(value)) {
            return Buffer.from(value);
        }

        if (value instanceof Date) {
            return new Date(value.getTime());
        }

        return structuredClone(value);
    }
}
