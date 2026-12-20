export const valid_types = [
    "STRING",
    "NUMBER",
    "BOOLEAN",
    "DATE",
    "OBJECT",
    "ARRAY",
    "BUFFER",
    "UUID",
    "DECIMAL",
    "ENUM",
    "JSON",
    "TEXT"
] as const;

export type DataType = typeof valid_types[number];