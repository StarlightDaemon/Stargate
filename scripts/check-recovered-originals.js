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
const targets = {
  stargate_solarpunk_astra: { folder: "solarpunk-astra", output: "solarpunk-original", modes: ["legacy", "shared"], suites: ["verify.cjs", "finish.cjs"] },
  stargate_lowmagic_gemini: { folder: "lowmagic-gemini", output: "lowmagic-original", modes: ["shared"], suites: ["e2e_verify.mjs"] },
  stargate_rushlight_gemini: { folder: "rushlight-gemini", output: "rushlight-original", modes: ["shared"], suites: ["run-test-suite.js"] }
};

async function runMode(exhibit, mode, runDirectory) {
  const target = targets[exhibit];
  const directory = path.join(runDirectory, mode);
  const fixtures = path.join(__dirname, "fixtures", target.folder);
  const provenance = JSON.parse(fs.readFileSync(path.join(fixtures, "provenance.json"), "utf8"));
  fs.mkdirSync(directory);
  const result = { exhibit, mode, status: "FAIL", suites: [] };
  let server;
  try {
    server = mode === "legacy"
      ? await legacy({ name: exhibit, server: "server.cjs" })
      : await startPreview({ ...selectExhibit(exhibit), port: 0 });
    const expected = [];
    for (const name of target.suites) {
      const original = provenance[name], script = path.join(fixtures, name);
      const source = fs.readFileSync(script, "utf8").replaceAll("\r\n", "\n");
      assert.match(original.original, /^[0-9a-f]{64}$/);
      assert.equal(crypto.createHash("sha256").update(source).digest("hex"), original.portable);
      const suite = { suite: name, originalSHA256: original.original, status: "FAIL" };
      result.suites.push(suite);
      const image = path.join(directory, "preview.png");
      assert.ok(!fs.existsSync(image), "Each fixture must generate its own preview");
      const processResult = await execute(process.execPath, [script], {
        timeout: 180000, windowsHide: true, maxBuffer: 4 * 1024 * 1024,
        env: { ...process.env, STARGATE_SOLAR_URL: server.url, STARGATE_SOLAR_EVIDENCE: directory,
          STARGATE_ORIGINAL_URL: server.url, STARGATE_ORIGINAL_EVIDENCE: directory,
          PUPPETEER_EXECUTABLE_PATH: process.env.PUPPETEER_EXECUTABLE_PATH || require("puppeteer").executablePath() }
      }).catch(error => error);
      const log = (processResult.stdout || "") + "\n" + (processResult.stderr || "");
      fs.writeFileSync(path.join(directory, name + ".log"), log);
      if (processResult instanceof Error) throw processResult;
      assert.doesNotMatch(log, /^\s*(?:\[FAIL\]|E2E VERIFICATION FAILED:|TEST RUNNER FATAL:)/m);
      if (original.records) {
        const evidence = JSON.parse(fs.readFileSync(path.join(directory, "verification.json"), "utf8"));
        assert.ok(!evidence.failure, evidence.failure);
        assert.deepEqual(evidence.errors, []);
        expected.push(...original.records);
        assert.deepEqual(evidence.tests.map(test => test.name), expected);
        suite.observations = evidence.tests.slice(-original.records.length);
        suite.cumulativeClicks = evidence.clicks.length;
      } else {
        assert.ok(typeof original.completion === "string" && original.completion.length > 0);
        assert.equal(log.split(/\r?\n/).filter(line => line.trim() === original.completion).length, 1, "Original completion marker");
        suite.completion = original.completion;
      }
      const { format, width, height } = await require("sharp")(image).metadata();
      assert.deepEqual([format, width, height], ["png", 800, 450]);
      suite.previewDimensions = [width, height];
      if (name !== target.suites.at(-1)) fs.renameSync(image, path.join(directory, name + ".preview.png"));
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

async function main(exhibit) {
  assert.ok(Object.hasOwn(targets, exhibit), "Choose a registered recovered original exhibit");
  const target = targets[exhibit];
  const output = path.resolve(__dirname, "../test", target.output);
  fs.mkdirSync(output, { recursive: true });
  const runDirectory = fs.mkdtempSync(path.join(output, "run-"));
  const results = [];
  for (const mode of target.modes) results.push(await runMode(exhibit, mode, runDirectory));
  const status = results.every(mode => mode.status === "PASS") ? "PASS" : "FAIL";
  const report = { exhibit, status, run: path.basename(runDirectory), results };
  fs.writeFileSync(path.join(output, "report.json"), JSON.stringify(report, null, 2) + "\n");
  for (const mode of results) console.log(mode.mode, mode.status, mode.error || "");
  if (status !== "PASS") process.exitCode = 1;
}

if (require.main === module) main(process.argv[2]).catch(error => { console.error(error); process.exitCode = 1; });
module.exports = { main };
