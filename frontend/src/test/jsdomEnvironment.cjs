const {
    default: BaseEnvironment,
} = require("@jest/environment-jsdom-abstract");
const jsdom = require("jsdom");

// jest-environment-jsdom is tied to an old jsdom; this is Jest's own way to bring a current one
module.exports = class JsdomEnvironment extends BaseEnvironment {
    constructor(config, context) {
        super(config, context, jsdom);
    }
};
