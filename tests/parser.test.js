const test = require("node:test");
const assert = require("node:assert");
const {parseReport, classify, converted, doctorQuestions, SAMPLES, TESTS} = require("../app.js");

test("parses a CBC line with abbreviation", () => {
  const {results} = parseReport("Hb 11.2 g/dL");
  assert.equal(results.length, 1);
  assert.equal(results[0].test.key, "hemoglobin");
  assert.equal(results[0].value, 11.2);
  assert.equal(results[0].status, "low");
});

test("longest alias wins: Total Cholesterol is not plain Cholesterol duplicate", () => {
  const {results} = parseReport("Total Cholesterol 228 mg/dL\nLDL Cholesterol 142 mg/dL\nHDL Cholesterol 38 mg/dL");
  assert.deepEqual(results.map(r=>r.test.key), ["chol_total","ldl","hdl"]);
  assert.deepEqual(results.map(r=>r.status), ["high","high","low"]);
});

test("Free T4 is not read as T4", () => {
  const {results} = parseReport("Free T4 1.0 ng/dL\nTotal T4 6.1 µg/dL");
  assert.deepEqual(results.map(r=>r.test.key), ["ft4","t4"]);
});

test("SGPT/SGOT abbreviations map to ALT/AST", () => {
  const {results} = parseReport("ALT (SGPT) 68 U/L\nAST (SGOT) 41 U/L");
  assert.deepEqual(results.map(r=>r.test.key), ["alt","ast"]);
  assert.equal(results[0].status, "high");
});

test("WBC and platelets printed per microlitre are normalised", () => {
  const {results} = parseReport("WBC 7200 /µL\nPlatelet Count 210000 /µL");
  assert.equal(results[0].value, 7.2);
  assert.equal(results[1].value, 210);
  assert.equal(results[0].status, "normal");
});

test("classify handles one-sided ranges", () => {
  const ldl = TESTS.find(t=>t.key==="ldl");
  const hdl = TESTS.find(t=>t.key==="hdl");
  assert.equal(classify(ldl, 80), "normal");
  assert.equal(classify(ldl, 130), "high");
  assert.equal(classify(hdl, 65), "normal"); // high HDL is not flagged
  assert.equal(classify(hdl, 35), "low");
});

test("unit conversion: glucose and vitamin D", () => {
  const g = TESTS.find(t=>t.key==="glucose_fasting");
  const d = TESTS.find(t=>t.key==="vitamin_d");
  assert.equal(converted(g, 180), "10 mmol/L");
  assert.equal(converted(d, 18), "45 nmol/L");
  assert.equal(converted(TESTS.find(t=>t.key==="tsh"), 2), null);
});

test("all three samples parse fully", () => {
  assert.equal(parseReport(SAMPLES.cbcLipid.text).results.length, 12);
  assert.equal(parseReport(SAMPLES.sugarThyroid.text).results.length, 7);
  assert.equal(parseReport(SAMPLES.liverKidney.text).results.length, 14);
});

test("unmatched numeric lines are reported, sample header ignored", () => {
  const {results, unmatched} = parseReport("SAMPLE REPORT (not a real patient)\nSome Obscure Marker 42 units\nTSH 2.1 µIU/mL");
  assert.equal(results.length, 1);
  assert.deepEqual(unmatched, ["Some Obscure Marker 42 units"]);
});

test("duplicate test lines keep the first value", () => {
  const {results} = parseReport("TSH 2.1 µIU/mL\nTSH 9.9 µIU/mL");
  assert.equal(results.length, 1);
  assert.equal(results[0].value, 2.1);
});

test("doctor questions cover flagged results in both languages", () => {
  const {results} = parseReport(SAMPLES.sugarThyroid.text);
  const en = doctorQuestions(results, "en");
  const hi = doctorQuestions(results, "hi");
  assert.ok(en.some(q=>q.includes("HbA1c") || q.includes("Glycated")));
  assert.ok(hi.length === en.length);
  assert.ok(en.length >= 4);
});

test("empty input parses to nothing", () => {
  assert.deepEqual(parseReport("").results, []);
  assert.deepEqual(parseReport("no numbers here").results, []);
});
