"use strict";

const { main } = require("./check-recovered-originals");

if (require.main === module) main("stargate_solarpunk_astra").catch(error => { console.error(error); process.exitCode = 1; });
