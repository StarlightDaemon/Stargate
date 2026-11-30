"use strict";

const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { execFile } = require("node:child_process");
const { promisify } = require("node:util");
const { legacy } = require("./check-pilot-browsers");
const { selectExhibit, startPreview } = require("./preview");

const execute = promisify(execFile);
const exhibit = "stargate_solarpunk_astra";
const fixtures = path.join(__dirname, "fixtures", "solarpunk-astra");
const provenance = require("./fixtures/solarpunk-astra/provenance.json");
const output = path.resolve(__dirname, "../test/solarpunk-original");

async function runMode(mode, runDirectory) {
  const directory = path.join(runDirectory, mode);
  fs.mkdirSync(directory);
  const result = { exhibit, mode, status: "FAIL", suites: [] };
  let server;
  try {
    server = mode === "legacy"
      ? await legacy({ name: exhibit, server: "server.cjs" })
      : await startPreview({ ...selectExhibit(exhibit), port: 0 });
    const expected = [];
    for (const name of ["verify.cjs", "finish.cjs"]) {
      const original = provenance[name], script = path.join(fixtures, name);
      const source = fs.readFileSync(script, "utf8").replaceAll("\r\n", "\n");
      assert.equal(crypto.createHash("sha256").update(source).digest("hex"), original.portable);
      const suite = { suite: name, originalSHA256: original.original, status: "FAIL" };
      result.suites.push(suite);
      await execute(process.execPath, [script], {
        timeout: 180000, windowsHide: true, maxBuffer: 4 * 1024 * 1024,
        env: { ...process.env, STARGATE_SOLAR_URL: server.url, STARGATE_SOLAR_EVIDENCE: directory,
          PUPPETEER_EXECUTABLE_PATH: process.env.PUPPETEER_EXECUTABLE_PATH || require("puppeteer").executablePath() }
      });
      const evidence = JSON.parse(fs.readFileSync(path.join(directory, "verification.json"), "utf8"));
      assert.ok(!evidence.failure, evidence.failure);
      assert.deepEqual(evidence.errors, []);
      expected.push(...original.records);
      assert.deepEqual(evidence.tests.map(test => test.name), expected);
      suite.observations = evidence.tests.slice(-original.records.length);
      suite.cumulativeClicks = evidence.clicks.length;
      suite.status = "PASS";
    }
    result.status = "PASS";
  } catch (error) {
    result.error = error.stack;
  } finally {
    if (server) await server.close();
  }
  return result;
}

async function main() {
  fs.mkdirSync(output, { recursive: true });
  const runDirectory = fs.mkdtempSync(path.join(output, "run-"));
  const results = [];
  for (const mode of ["legacy", "shared"]) results.push(await runMode(mode, runDirectory));
  const status = results.every(mode => mode.status === "PASS") ? "PASS" : "FAIL";
  const report = { exhibit, status, run: path.basename(runDirectory), results };
  fs.writeFileSync(path.join(output, "report.json"), JSON.stringify(report, null, 2) + "\n");
  for (const mode of results) console.log(mode.mode, mode.status, mode.error || "");
  if (status !== "PASS") process.exitCode = 1;
}

if (require.main === module) main().catch(error => { console.error(error); process.exitCode = 1; });
