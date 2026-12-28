"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const src_1 = require("../../src");
async function run() {
    // const schema1 = new Schema({ age: "NOT_A_TYPE" });
    // const schema2 = new Schema({
    //     age: Types.string
    // });
    //
    // console.log(schema1);
    // console.log(schema2);
    const schema = new src_1.Schema({
        id: {
            type: src_1.Types.uuid,
            required: true,
            unique: true,
        }
    });
    console.log(schema);
}
void run();
