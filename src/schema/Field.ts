import { matchesType, normaliseType } from "../utils";
import { DataType } from "./Types";
import { SchemaError } from "../exceptions";
import { Types } from "../enums";
import { Model } from "../model";

export class Field {
    private required: boolean;
    private trim: boolean;
    private unique: boolean;
    private nullable: boolean;
    private lowercase: boolean;
    private uppercase: boolean;
    private primaryKey: boolean;
    private autoIncrement: boolean;
    private index: boolean;

    private min: number | undefined;
    private max: number | undefined;

    private minLength: number | undefined;
    private maxLength: number | undefined;

    private minItems: number | undefined;
    private maxItems: number | undefined;

    private precision: number | undefined;
    private scale: number | undefined;

    private enum: unknown[];
    private default: unknown;

    private references: { [p: string]: unknown } | undefined;

    private readonly type: DataType;
    private readonly passedInType: unknown;

    constructor(private readonly field: string, type: unknown) {
        this.passedInType = type;

        this.field = field;
        this.type = this.validateType(type);

        this.required = false;
        this.trim = false;
        this.unique = false;
        this.nullable = false;
        this.lowercase = false;
        this.uppercase = false;
        this.primaryKey = false;
        this.autoIncrement = false;
        this.index = false;

        this.min = undefined;
        this.max = undefined;

        this.minLength = undefined;
        this.maxLength = undefined;

        this.minItems = undefined;
        this.maxItems = undefined;

        this.precision = undefined;
        this.scale = undefined;

        this.default = undefined;
        this.enum = [];

        this.references = undefined;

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

                if (this.type !== Types.TEXT && this.type !== Types.STRING && this.type !== Types.ENUM && this.type !== Types.VARCHAR && this.type !== Types.CHAR) {
                    throw new SchemaError(
                        `The trim option for field "${this.field}" is only valid for STRING, TEXT, ENUM, VARCHAR, or CHAR fields; this field is type "${this.type}"`,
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

            if (hasOption("lowercase")) {
                const lowercase = definition.lowercase;

                if (typeof lowercase !== "boolean") {
                    throw new SchemaError(
                        `The lowercase option for field "${this.field}" must be a boolean`,
                        "D040"
                    )
                }

                if (this.type !== Types.STRING && this.type !== Types.TEXT && this.type !== Types.VARCHAR && this.type !== Types.CHAR) {
                    throw new SchemaError(
                        `The lowercase option for field "${this.field}" is only valid for STRING, TEXT, VARCHAR, or CHAR fields; this field is type "${this.type}"`,
                        "D040"
                    )
                }

                if (lowercase) {
                    if (hasOption("uppercase")) {
                        const uppercase = Boolean(definition.uppercase as Boolean);

                        if (uppercase) {
                            throw new SchemaError(
                                `The lowercase and uppercase options cannot both be true for field "${this.field}"`,
                                "D040"
                            )
                        }
                    }
                }

                this.lowercase = lowercase;
            }

            if (hasOption("uppercase")) {
                const uppercase = definition.uppercase;

                if (typeof uppercase !== "boolean") {
                    throw new SchemaError(
                        `The uppercase option for field "${this.field}" must be a boolean`,
                        "D040"
                    )
                }

                if (this.type !== Types.STRING && this.type !== Types.TEXT && this.type !== Types.VARCHAR && this.type !== Types.CHAR) {
                    throw new SchemaError(
                        `The uppercase option for field "${this.field}" is only valid for STRING, TEXT, VARCHAR, or CHAR fields; this field is type "${this.type}"`,
                        "D040"
                    )
                }

                if (uppercase) {
                    if (hasOption("lowercase")) {
                        const lowercase = Boolean(definition.lowercase as Boolean);

                        if (lowercase) {
                            throw new SchemaError(
                                `The lowercase and uppercase options cannot both be true for field "${this.field}"`,
                                "D040"
                            )
                        }
                    }
                }

                this.uppercase = uppercase;
            }

            if (hasOption("primaryKey")) {
                const primaryKey = definition.primaryKey;

                if (typeof primaryKey !== "boolean") {
                    throw new SchemaError(
                        `The primaryKey option for field "${this.field}" must be a boolean`,
                        "D040"
                    )
                }

                if (this.type === Types.JSON) {
                    throw new SchemaError(
                        `The primaryKey option for field "${this.field}" cannot be applied to type "${this.type}"`,
                        "D040"
                    )
                }

                this.primaryKey = primaryKey
            }

            if (hasOption("autoIncrement")) {
                const autoIncrement = definition.autoIncrement;

                if (typeof autoIncrement !== "boolean") {
                    throw new SchemaError(
                        `The autoIncrement option for field "${this.field}" must be a boolean`,
                        "D040"
                    )
                }

                if (this.type !== Types.INT && this.type !== Types.BIGINT && this.type !== Types.SMALLINT) {
                    throw new SchemaError(
                        `The autoIncrement option for field "${this.field}" is only valid for INT, BIGINT, or SMALLINT fields; this field is type "${this.type}"`,
                        "D040"
                    )
                }

                this.autoIncrement = autoIncrement;
            }

            if (hasOption("index")) {
                const index = definition.index;

                if (typeof index !== "boolean") {
                    throw new SchemaError(
                        `The index option for field "${this.field}" must be a boolean`,
                        "D040"
                    )
                }

                this.index = index;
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

                if (this.type !== Types.NUMBER && this.type !== Types.DECIMAL && this.type !== Types.INT && this.type !== Types.BIGINT && this.type !== Types.SMALLINT && this.type !== Types.FLOAT && this.type !== Types.DOUBLE && this.type !== Types.MONEY && this.type !== Types.DATE && this.type !== Types.TIME && this.type !== Types.TIMESTAMP && this.type !== Types.INTERVAL) {
                    throw new SchemaError(
                        `The min option for field "${this.field}" is only valid for numeric or date/time fields; this field is type "${this.type}"`,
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

                if (this.type !== Types.NUMBER && this.type !== Types.DECIMAL && this.type !== Types.INT && this.type !== Types.BIGINT && this.type !== Types.SMALLINT && this.type !== Types.FLOAT && this.type !== Types.DOUBLE && this.type !== Types.MONEY && this.type !== Types.DATE && this.type !== Types.TIME && this.type !== Types.TIMESTAMP && this.type !== Types.INTERVAL) {
                    throw new SchemaError(
                        `The max option for field "${this.field}" is only valid for numeric or date/time fields; this field is type "${this.type}"`,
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
            if (hasOption("minlength")) {
                const minLengthOption = definition.minlength;

                if (typeof minLengthOption !== "number" || !Number.isInteger(minLengthOption) || minLengthOption < 0) {
                    throw new SchemaError(
                        `The minLength option for field "${this.field}" must be a non-negative integer`,
                        "D040"
                    )
                }

                if (this.type !== Types.STRING && this.type !== Types.TEXT && this.type !== Types.ENUM && this.type !== Types.VARCHAR && this.type !== Types.CHAR) {
                    throw new SchemaError(
                        `The minLength option for field "${this.field}" is only valid for STRING, TEXT, ENUM, VARCHAR, or CHAR fields; this field is type "${this.type}"`,
                        "D040"
                    )
                }

                minLength = minLengthOption;
                this.minLength = minLengthOption;
            }

            let maxLength: number | undefined;
            if (hasOption("maxlength")) {
                const maxLengthOption = definition.maxlength;

                if (typeof maxLengthOption !== "number" || !Number.isInteger(maxLengthOption) || maxLengthOption < 0) {
                    throw new SchemaError(
                        `The maxLength option for field "${this.field}" must be a non-negative integer`,
                        "D040"
                    )
                }

                if (this.type !== Types.STRING && this.type !== Types.TEXT && this.type !== Types.ENUM && this.type !== Types.VARCHAR && this.type !== Types.CHAR) {
                    throw new SchemaError(
                        `The maxLength option for field "${this.field}" is only valid for STRING, TEXT, ENUM, VARCHAR, or CHAR fields; this field is type "${this.type}"`,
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

                if (this.type !== Types.ARRAY) {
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

                if (this.type !== Types.ARRAY) {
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

            if (hasOption("precision")) {
                const precisionOption = definition.precision;

                if (this.type !== Types.DECIMAL && this.type !== Types.TIME && this.type !== Types.TIMESTAMP && this.type !== Types.INTERVAL) {
                    throw new SchemaError(
                        `The precision option for field "${this.field}" is only valid for DECIMAL, TIME, TIMESTAMP, or INTERVAL fields; this field is type "${this.type}"`,
                        "D040"
                    )
                }

                if (this.type === Types.DECIMAL) {
                    if (typeof precisionOption !== "number" || !Number.isFinite(precisionOption) || precisionOption < 1 || precisionOption > 1000) {
                        throw new SchemaError(
                            `The precision option for DECIMAL field "${this.field}" must be a number between 1 and 1000`,
                            "D040"
                        )
                    }
                }

                else {
                    if (typeof precisionOption !== "number" || !Number.isFinite(precisionOption) || precisionOption < 0 || precisionOption > 6) {
                        throw new SchemaError(
                            `The precision option for field "${this.field}" must be a number between 0 and 6`,
                            "D040"
                        )
                    }
                }

                this.precision = precisionOption;
            }

            if (hasOption("scale")) {
                const scaleOption = definition.scale;

                if (this.type !== Types.DECIMAL) {
                    throw new SchemaError(
                        `The scale option for field "${this.field}" is only valid for DECIMAL fields; this field is type "${this.type}"`,
                        "D040"
                    )
                }

                if (typeof scaleOption !== "number" || !Number.isFinite(scaleOption) || scaleOption < -1000 || scaleOption > 1000) {
                    throw new SchemaError(
                        `The scale option for DECIMAL field "${this.field}" must be a number between -1000 and 1000`,
                        "D040"
                    )
                }

                if (!hasOption("precision")) {
                    throw new SchemaError(
                        `The scale option for DECIMAL field "${this.field}" requires a precision option`,
                        "D040"
                    )
                }


                this.scale = scaleOption;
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

                if (this.type !== Types.STRING && this.type !== Types.NUMBER && this.type !== Types.BOOLEAN && this.type !== Types.DATE && this.type !== Types.TIME && this.type !== Types.TIMESTAMP && this.type !== Types.UUID && this.type !== Types.DECIMAL && this.type !== Types.TEXT && this.type !== Types.INT && this.type !== Types.ENUM && this.type !== Types.BIGINT && this.type !== Types.SMALLINT && this.type !== Types.FLOAT && this.type !== Types.DOUBLE && this.type !== Types.CHAR && this.type !== Types.VARCHAR && this.type !== Types.INTERVAL && this.type !== Types.MONEY && this.type !== Types.INET && this.type !== Types.CIDR && this.type !== Types.BIT) {
                    throw new SchemaError(
                        `The enum option for field "${this.field}" is not supported for type "${this.type}"`,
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

            if (hasOption("references")) {
                const rawReferences = definition.references;

                if (rawReferences === null || typeof rawReferences !== "object" || Array.isArray(rawReferences)) {
                    throw new SchemaError(
                        `The references option for field "${this.field}" must be an object with model and field properties`,
                        "D040"
                    )
                }

                if (!Object.prototype.hasOwnProperty.call(rawReferences, "model")) {
                    throw new SchemaError(
                        `The references option for field "${this.field}" is missing the model property`,
                        "D040"
                    );
                }

                if (!Object.prototype.hasOwnProperty.call(rawReferences, "field")) {
                    throw new SchemaError(
                        `The references option for field "${this.field}" is missing the field property`,
                        "D040"
                    )
                }

                const referenceOption = rawReferences as Record<string, unknown>;

                const model = referenceOption.model;
                const field = referenceOption.field;

                if (!model || !(model instanceof Model)) {
                    throw new SchemaError(
                        `The model property in the references option for field "${this.field}" must be a model`,
                        "D040"
                    )
                }

                if (typeof field !== "string" || field.length === 0) {
                    throw new SchemaError(
                        `The field property in the references option for field "${this.field}" must be a non-empty field name`,
                        "D040"
                    )
                }

                const storedField = model.getSchema().getField(field);

                if (!storedField) {
                    throw new SchemaError(
                        `The references option for field "${this.field}" points to unknown field "${field}"`,
                        "D040"
                    )
                }

                if (!storedField.getPrimaryKey() && !storedField.getUnique()) {
                    throw new SchemaError(
                        `The referenced field "${field}" must be a primary key or unique field`,
                        "D040"
                    )
                }

                if (this.type !== storedField.getType()) {
                    throw new SchemaError(
                        `The references option for field "${this.field}" must reference a field with the same type; this field is type "${this.type}" and the referenced field is type "${storedField.getType()}"`,
                        "D040"
                    )
                }

                this.references = { ...referenceOption };
            }

            if (hasOption("default")) {
                let defaultValue = definition.default;

                if (!this.nullable) {
                    if (defaultValue === null || defaultValue === undefined) {
                        throw new SchemaError(
                            `The default value for field "${this.field}" cannot be null when nullable is false`,
                            "D040"
                        )
                    }
                }

                if (defaultValue === undefined) {
                    defaultValue = null;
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

            const allowedOptions = ["type", "required", "min", "max", "minlength", "maxlength", "minItems", "maxItems", "enum", "default", "trim", "unique", "nullable", "precision", "scale", "lowercase", "uppercase", "primaryKey", "autoIncrement", "references", "index"];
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

    public getLowercase(): boolean {
        return this.lowercase;
    }

    public getUppercase(): boolean {
        return this.uppercase;
    }

    public getPrimaryKey(): boolean {
        return this.primaryKey;
    }

    public getAutoIncrement(): boolean {
        return this.autoIncrement;
    }

    public getIndex(): boolean {
        return this.index;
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

    public getScale(): number | undefined {
        return this.scale;
    }

    public getPrecision(): number | undefined {
        return this.precision;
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

    public getReferences(): { model?: Model, field?: string } {
        return {
            ...this.references
        };
    }

    public getDefault(): unknown {
        return this.copyValue(this.default);
    }

    public _type(): unknown {
        return typeof this.passedInType;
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
