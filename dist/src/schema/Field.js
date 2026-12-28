"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Field = void 0;
const utils_1 = require("../utils");
const exceptions_1 = require("../exceptions");
const enums_1 = require("../enums");
class Field {
    constructor(field, type) {
        this.field = field;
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
    validateType(type) {
        try {
            if (type && typeof type === "object") {
                const definition = type;
                if (!Object.prototype.hasOwnProperty.call(definition, "type")) {
                    throw new exceptions_1.SchemaError(`Field definition for "${this.field}" is missing a type`, "D040");
                }
                type = definition.type;
            }
            return (0, utils_1.normaliseType)(type);
        }
        catch (error) {
            if (error instanceof exceptions_1.SchemaError) {
                throw error;
            }
            throw new exceptions_1.SchemaError(`Could not normalize the type for field "${this.field}": ${error instanceof Error ? error.message : String(error)}`, "D047");
        }
    }
    updateOptions(type) {
        if (type && typeof type === "object") {
            const definition = type;
            const hasOption = (name) => Object.prototype.hasOwnProperty.call(definition, name);
            if (hasOption("required")) {
                const required = definition.required;
                if (typeof required !== "boolean") {
                    throw new exceptions_1.SchemaError(`The required option for field "${this.field}" must be a boolean`, "D040");
                }
                this.required = required;
            }
            if (hasOption("trim")) {
                const trim = definition.trim;
                if (typeof trim !== "boolean") {
                    throw new exceptions_1.SchemaError(`The trim option for field "${this.field}" must be a boolean`, "D040");
                }
                if (this.type !== enums_1.Types.TEXT && this.type !== enums_1.Types.STRING && this.type !== enums_1.Types.ENUM && this.type !== enums_1.Types.VARCHAR && this.type !== enums_1.Types.CHAR) {
                    throw new exceptions_1.SchemaError(`The trim option for field "${this.field}" is only valid for STRING, TEXT, ENUM, VARCHAR, or CHAR fields; this field is type "${this.type}"`, "D040");
                }
                this.trim = trim;
            }
            if (hasOption("unique")) {
                const unique = definition.unique;
                if (typeof unique !== "boolean") {
                    throw new exceptions_1.SchemaError(`The unique option for field "${this.field}" must be a boolean`, "D040");
                }
                this.unique = unique;
            }
            if (hasOption("nullable")) {
                const nullable = definition.nullable;
                if (typeof nullable !== "boolean") {
                    throw new exceptions_1.SchemaError(`The nullable option for field "${this.field}" must be a boolean`, "D040");
                }
                this.nullable = nullable;
            }
            if (hasOption("lowercase")) {
                const lowercase = definition.lowercase;
                if (typeof lowercase !== "boolean") {
                    throw new exceptions_1.SchemaError(`The lowercase option for field "${this.field}" must be a boolean`, "D040");
                }
                if (this.type !== enums_1.Types.STRING && this.type !== enums_1.Types.TEXT && this.type !== enums_1.Types.VARCHAR && this.type !== enums_1.Types.CHAR) {
                    throw new exceptions_1.SchemaError(`The lowercase option for field "${this.field}" is only valid for STRING, TEXT, VARCHAR, or CHAR fields; this field is type "${this.type}"`, "D040");
                }
                if (lowercase) {
                    if (hasOption("uppercase")) {
                        const uppercase = Boolean(definition.uppercase);
                        if (uppercase) {
                            throw new exceptions_1.SchemaError(`The lowercase and uppercase options cannot both be true for field "${this.field}"`, "D040");
                        }
                    }
                }
                this.lowercase = lowercase;
            }
            if (hasOption("uppercase")) {
                const uppercase = definition.uppercase;
                if (typeof uppercase !== "boolean") {
                    throw new exceptions_1.SchemaError(`The uppercase option for field "${this.field}" must be a boolean`, "D040");
                }
                if (this.type !== enums_1.Types.STRING && this.type !== enums_1.Types.TEXT && this.type !== enums_1.Types.VARCHAR && this.type !== enums_1.Types.CHAR) {
                    throw new exceptions_1.SchemaError(`The uppercase option for field "${this.field}" is only valid for STRING, TEXT, VARCHAR, or CHAR fields; this field is type "${this.type}"`, "D040");
                }
                if (uppercase) {
                    if (hasOption("lowercase")) {
                        const lowercase = Boolean(definition.lowercase);
                        if (lowercase) {
                            throw new exceptions_1.SchemaError(`The lowercase and uppercase options cannot both be true for field "${this.field}"`, "D040");
                        }
                    }
                }
                this.uppercase = uppercase;
            }
            if (hasOption("primaryKey")) {
                const primaryKey = definition.primaryKey;
                if (typeof primaryKey !== "boolean") {
                    throw new exceptions_1.SchemaError(`The primaryKey option for field "${this.field}" must be a boolean`, "D040");
                }
                if (this.type === enums_1.Types.JSON) {
                    throw new exceptions_1.SchemaError(`The primaryKey option for field "${this.field}" cannot be applied to type "${this.type}"`, "D040");
                }
                this.primaryKey = primaryKey;
            }
            if (hasOption("autoIncrement")) {
                const autoIncrement = definition.autoIncrement;
                if (typeof autoIncrement !== "boolean") {
                    throw new exceptions_1.SchemaError(`The autoIncrement option for field "${this.field}" must be a boolean`, "D040");
                }
                if (this.type !== enums_1.Types.INT && this.type !== enums_1.Types.BIGINT && this.type !== enums_1.Types.SMALLINT) {
                    throw new exceptions_1.SchemaError(`The autoIncrement option for field "${this.field}" is only valid for INT, BIGINT, or SMALLINT fields; this field is type "${this.type}"`, "D040");
                }
                this.autoIncrement = autoIncrement;
            }
            if (hasOption("index")) {
                const index = definition.index;
                if (typeof index !== "boolean") {
                    throw new exceptions_1.SchemaError(`The index option for field "${this.field}" must be a boolean`, "D040");
                }
                this.index = index;
            }
            let min;
            if (hasOption("min")) {
                const minOption = definition.min;
                if (typeof minOption !== "number" || !Number.isFinite(minOption)) {
                    throw new exceptions_1.SchemaError(`The min option for field "${this.field}" must be a finite number`, "D040");
                }
                if (this.type !== enums_1.Types.NUMBER && this.type !== enums_1.Types.DECIMAL && this.type !== enums_1.Types.INT && this.type !== enums_1.Types.BIGINT && this.type !== enums_1.Types.SMALLINT && this.type !== enums_1.Types.FLOAT && this.type !== enums_1.Types.DOUBLE && this.type !== enums_1.Types.MONEY && this.type !== enums_1.Types.DATE && this.type !== enums_1.Types.TIME && this.type !== enums_1.Types.TIMESTAMP && this.type !== enums_1.Types.INTERVAL) {
                    throw new exceptions_1.SchemaError(`The min option for field "${this.field}" is only valid for numeric or date/time fields; this field is type "${this.type}"`, "D040");
                }
                min = minOption;
                this.min = minOption;
            }
            let max;
            if (hasOption("max")) {
                const maxOption = definition.max;
                if (typeof maxOption !== "number" || !Number.isFinite(maxOption)) {
                    throw new exceptions_1.SchemaError(`The max option for field "${this.field}" must be a finite number`, "D040");
                }
                if (this.type !== enums_1.Types.NUMBER && this.type !== enums_1.Types.DECIMAL && this.type !== enums_1.Types.INT && this.type !== enums_1.Types.BIGINT && this.type !== enums_1.Types.SMALLINT && this.type !== enums_1.Types.FLOAT && this.type !== enums_1.Types.DOUBLE && this.type !== enums_1.Types.MONEY && this.type !== enums_1.Types.DATE && this.type !== enums_1.Types.TIME && this.type !== enums_1.Types.TIMESTAMP && this.type !== enums_1.Types.INTERVAL) {
                    throw new exceptions_1.SchemaError(`The max option for field "${this.field}" is only valid for numeric or date/time fields; this field is type "${this.type}"`, "D040");
                }
                max = maxOption;
                this.max = maxOption;
                if (min !== undefined && min > maxOption) {
                    throw new exceptions_1.SchemaError(`The min option cannot be greater than max for field "${this.field}"`, "D040");
                }
            }
            let minLength;
            if (hasOption("minlength")) {
                const minLengthOption = definition.minlength;
                if (typeof minLengthOption !== "number" || !Number.isInteger(minLengthOption) || minLengthOption < 0) {
                    throw new exceptions_1.SchemaError(`The minLength option for field "${this.field}" must be a non-negative integer`, "D040");
                }
                if (this.type !== enums_1.Types.STRING && this.type !== enums_1.Types.TEXT && this.type !== enums_1.Types.ENUM && this.type !== enums_1.Types.VARCHAR && this.type !== enums_1.Types.CHAR) {
                    throw new exceptions_1.SchemaError(`The minLength option for field "${this.field}" is only valid for STRING, TEXT, ENUM, VARCHAR, or CHAR fields; this field is type "${this.type}"`, "D040");
                }
                minLength = minLengthOption;
                this.minLength = minLengthOption;
            }
            let maxLength;
            if (hasOption("maxlength")) {
                const maxLengthOption = definition.maxlength;
                if (typeof maxLengthOption !== "number" || !Number.isInteger(maxLengthOption) || maxLengthOption < 0) {
                    throw new exceptions_1.SchemaError(`The maxLength option for field "${this.field}" must be a non-negative integer`, "D040");
                }
                if (this.type !== enums_1.Types.STRING && this.type !== enums_1.Types.TEXT && this.type !== enums_1.Types.ENUM && this.type !== enums_1.Types.VARCHAR && this.type !== enums_1.Types.CHAR) {
                    throw new exceptions_1.SchemaError(`The maxLength option for field "${this.field}" is only valid for STRING, TEXT, ENUM, VARCHAR, or CHAR fields; this field is type "${this.type}"`, "D040");
                }
                maxLength = maxLengthOption;
                this.maxLength = maxLengthOption;
                if (minLength !== undefined && minLength > maxLengthOption) {
                    throw new exceptions_1.SchemaError(`The minLength option cannot be greater than maxLength for field "${this.field}"`, "D040");
                }
            }
            let minItems;
            if (hasOption("minItems")) {
                const minItemsOption = definition.minItems;
                if (typeof minItemsOption !== "number" || !Number.isInteger(minItemsOption) || minItemsOption < 0) {
                    throw new exceptions_1.SchemaError(`The minItems option for field "${this.field}" must be a non-negative integer`, "D040");
                }
                if (this.type !== enums_1.Types.ARRAY) {
                    throw new exceptions_1.SchemaError(`The minItems option for field "${this.field}" is only valid for ARRAY fields; this field is type "${this.type}"`, "D040");
                }
                minItems = minItemsOption;
                this.minItems = minItemsOption;
            }
            let maxItems;
            if (hasOption("maxItems")) {
                const maxItemsOption = definition.maxItems;
                if (typeof maxItemsOption !== "number" || !Number.isInteger(maxItemsOption) || maxItemsOption < 0) {
                    throw new exceptions_1.SchemaError(`The maxItems option for field "${this.field}" must be a non-negative integer`, "D040");
                }
                if (this.type !== enums_1.Types.ARRAY) {
                    throw new exceptions_1.SchemaError(`The maxItems option for field "${this.field}" is only valid for ARRAY fields; this field is type "${this.type}"`, "D040");
                }
                maxItems = maxItemsOption;
                this.maxItems = maxItemsOption;
                if (minItems !== undefined && minItems > maxItemsOption) {
                    throw new exceptions_1.SchemaError(`The minItems option cannot be greater than maxItems for field "${this.field}"`, "D040");
                }
            }
            if (hasOption("precision")) {
                const precisionOption = definition.precision;
                if (this.type !== enums_1.Types.DECIMAL && this.type !== enums_1.Types.TIME && this.type !== enums_1.Types.TIMESTAMP && this.type !== enums_1.Types.INTERVAL) {
                    throw new exceptions_1.SchemaError(`The precision option for field "${this.field}" is only valid for DECIMAL, TIME, TIMESTAMP, or INTERVAL fields; this field is type "${this.type}"`, "D040");
                }
                if (this.type === enums_1.Types.DECIMAL) {
                    if (typeof precisionOption !== "number" || !Number.isFinite(precisionOption) || precisionOption < 1 || precisionOption > 1000) {
                        throw new exceptions_1.SchemaError(`The precision option for DECIMAL field "${this.field}" must be a number between 1 and 1000`, "D040");
                    }
                }
                else {
                    if (typeof precisionOption !== "number" || !Number.isFinite(precisionOption) || precisionOption < 0 || precisionOption > 6) {
                        throw new exceptions_1.SchemaError(`The precision option for field "${this.field}" must be a number between 0 and 6`, "D040");
                    }
                }
                this.precision = precisionOption;
            }
            if (hasOption("scale")) {
                const scaleOption = definition.scale;
                if (this.type !== enums_1.Types.DECIMAL) {
                    throw new exceptions_1.SchemaError(`The scale option for field "${this.field}" is only valid for DECIMAL fields; this field is type "${this.type}"`, "D040");
                }
                if (typeof scaleOption !== "number" || !Number.isFinite(scaleOption) || scaleOption < -1000 || scaleOption > 1000) {
                    throw new exceptions_1.SchemaError(`The scale option for DECIMAL field "${this.field}" must be a number between -1000 and 1000`, "D040");
                }
                if (!hasOption("precision")) {
                    throw new exceptions_1.SchemaError(`The scale option for DECIMAL field "${this.field}" requires a precision option`, "D040");
                }
                this.scale = scaleOption;
            }
            let en;
            if (hasOption("enum")) {
                const enumOption = definition.enum;
                if (!Array.isArray(enumOption)) {
                    throw new exceptions_1.SchemaError(`The enum option for "${this.field}" must be an array`, "D040");
                }
                if (enumOption.length === 0) {
                    throw new exceptions_1.SchemaError(`The enum option for "${this.field}" cannot be empty`, "D040");
                }
                if (this.type !== enums_1.Types.STRING && this.type !== enums_1.Types.NUMBER && this.type !== enums_1.Types.BOOLEAN && this.type !== enums_1.Types.DATE && this.type !== enums_1.Types.TIME && this.type !== enums_1.Types.TIMESTAMP && this.type !== enums_1.Types.UUID && this.type !== enums_1.Types.DECIMAL && this.type !== enums_1.Types.TEXT && this.type !== enums_1.Types.INT && this.type !== enums_1.Types.ENUM && this.type !== enums_1.Types.BIGINT && this.type !== enums_1.Types.SMALLINT && this.type !== enums_1.Types.FLOAT && this.type !== enums_1.Types.DOUBLE && this.type !== enums_1.Types.CHAR && this.type !== enums_1.Types.VARCHAR && this.type !== enums_1.Types.INTERVAL && this.type !== enums_1.Types.MONEY && this.type !== enums_1.Types.INET && this.type !== enums_1.Types.CIDR && this.type !== enums_1.Types.BIT) {
                    throw new exceptions_1.SchemaError(`The enum option for field "${this.field}" is not supported for type "${this.type}"`, "D040");
                }
                if (enumOption.some(val => !(0, utils_1.matchesType)(this.type, val))) {
                    throw new exceptions_1.SchemaError(`Every value in the enum option for field "${this.field}" must match its declared type "${this.type}"`, "D040");
                }
                en = [...enumOption];
                this.enum = en;
            }
            if (hasOption("references")) {
                const referenceOption = definition.references;
                if (referenceOption === null || typeof referenceOption !== "object" || Array.isArray(referenceOption)) {
                    throw new exceptions_1.SchemaError(`The references option for field "${this.field}" must be an object with model and field properties`, "D040");
                }
                if (!Object.prototype.hasOwnProperty.call(referenceOption, "model")) {
                    throw new exceptions_1.SchemaError(`The references option for field "${this.field}" is missing the model property`, "D040");
                }
                if (!Object.prototype.hasOwnProperty.call(referenceOption, "field")) {
                    throw new exceptions_1.SchemaError(`The references option for field "${this.field}" is missing the field property`, "D040");
                }
                const model = referenceOption.model;
                const field = referenceOption.field;
                if (!model) {
                    throw new exceptions_1.SchemaError(`The model property in the references option for field "${this.field}" must be a model`, "D040");
                }
                if (typeof field !== "string" || field.length === 0) {
                    throw new exceptions_1.SchemaError(`The field property in the references option for field "${this.field}" must be a non-empty field name`, "D040");
                }
                const storedField = model.getSchema().getField(field);
                if (!storedField) {
                    throw new exceptions_1.SchemaError(`The references option for field "${this.field}" points to unknown field "${field}"`, "D040");
                }
                if (!storedField.getPrimaryKey() && !storedField.getUnique()) {
                    throw new exceptions_1.SchemaError(`The referenced field "${field}" must be a primary key or unique field`, "D040");
                }
                if (this.field !== storedField.getField()) {
                    throw new exceptions_1.SchemaError(`The references option for field "${this.field}" must reference a field with the same name`, "D040");
                }
                this.references = { ...referenceOption };
            }
            if (hasOption("default")) {
                let defaultValue = definition.default;
                if (!this.nullable) {
                    if (defaultValue === null || defaultValue === undefined) {
                        throw new exceptions_1.SchemaError(`The default value for field "${this.field}" cannot be null when nullable is false`, "D040");
                    }
                }
                if (defaultValue === undefined) {
                    defaultValue = null;
                }
                if (!(0, utils_1.matchesType)(this.type, defaultValue) && defaultValue !== null && defaultValue !== undefined) {
                    throw new exceptions_1.SchemaError(`The default value for field "${this.field}" must match its declared type "${this.type}"`, "D040");
                }
                if (min !== undefined && typeof defaultValue === "number") {
                    if (defaultValue < min) {
                        throw new exceptions_1.SchemaError(`The default value for field "${this.field}" cannot be less than the min value ${min}`, "D040");
                    }
                }
                if (max !== undefined && typeof defaultValue === "number") {
                    if (defaultValue > max) {
                        throw new exceptions_1.SchemaError(`The default value for field "${this.field}" cannot be greater than the max value ${max}`, "D040");
                    }
                }
                if (en !== undefined) {
                    if (defaultValue !== null && !en.includes(defaultValue)) {
                        throw new exceptions_1.SchemaError(`The default value for field "${this.field}" must be one of the configured enum values`, "D040");
                    }
                }
                if (minLength !== undefined && typeof defaultValue === "string" && defaultValue.length < minLength) {
                    throw new exceptions_1.SchemaError(`The default value for field "${this.field}" is shorter than minLength ${minLength}`, "D040");
                }
                if (maxLength !== undefined && typeof defaultValue === "string" && defaultValue.length > maxLength) {
                    throw new exceptions_1.SchemaError(`The default value for field "${this.field}" is longer than maxLength ${maxLength}`, "D040");
                }
                if (minItems !== undefined && Array.isArray(defaultValue) && defaultValue.length < minItems) {
                    throw new exceptions_1.SchemaError(`The default value for field "${this.field}" has fewer than minItems ${minItems}`, "D040");
                }
                if (maxItems !== undefined && Array.isArray(defaultValue) && defaultValue.length > maxItems) {
                    throw new exceptions_1.SchemaError(`The default value for field "${this.field}" has more than maxItems ${maxItems}`, "D040");
                }
                this.default = this.copyValue(defaultValue);
            }
            const allowedOptions = ["type", "required", "min", "max", "minlength", "maxlength", "minItems", "maxItems", "enum", "default", "trim", "unique", "nullable", "precision", "scale", "lowercase", "uppercase", "primaryKey", "autoIncrement", "references", "index"];
            const unknownOption = Object.keys(definition).find(key => !allowedOptions.includes(key));
            if (unknownOption) {
                throw new exceptions_1.SchemaError(`Unknown option "${unknownOption}" in field definition for "${this.field}". Allowed options are: ${allowedOptions.join(", ")}.`, "D040");
            }
        }
    }
    getRequired() {
        return this.required;
    }
    getTrim() {
        return this.trim;
    }
    getUnique() {
        return this.unique;
    }
    getNullable() {
        return this.nullable;
    }
    getLowercase() {
        return this.lowercase;
    }
    getUppercase() {
        return this.uppercase;
    }
    getPrimaryKey() {
        return this.primaryKey;
    }
    getAutoIncrement() {
        return this.autoIncrement;
    }
    getIndex() {
        return this.index;
    }
    getMin() {
        return this.min;
    }
    getMax() {
        return this.max;
    }
    getMinLength() {
        return this.minLength;
    }
    getMaxLength() {
        return this.maxLength;
    }
    getMinItems() {
        return this.minItems;
    }
    getMaxItems() {
        return this.maxItems;
    }
    getScale() {
        return this.scale;
    }
    getPrecision() {
        return this.precision;
    }
    getEnum() {
        return [...this.enum];
    }
    getField() {
        return this.field;
    }
    getType() {
        return this.type;
    }
    getReferences() {
        return {
            ...this.references
        };
    }
    getDefault() {
        return this.copyValue(this.default);
    }
    _type() {
        return typeof this.passedInType;
    }
    copyValue(value) {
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
exports.Field = Field;
