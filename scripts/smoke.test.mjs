import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function read(relativePath) {
  return readFileSync(join(root, relativePath), "utf8").replace(/^\uFEFF/, "");
}

test("required project files exist", () => {
  const required = [
    "README.md",
    "LICENSE",
    "s3-inventory-form/index.html",
    "s3-inventory-form/styles.css",
    "s3-inventory-form/app.js",
    "aws-inventory-backend/index.mjs",
    "aws-inventory-backend/package.json",
    "n8n_inventory_checkout_email_import.json",
    "n8n_supply_inventory_import.json",
    "n8n_diagnostic_import.json"
  ];

  for (const file of required) {
    assert.ok(existsSync(join(root, file)), `missing ${file}`);
  }
});

test("JavaScript sources parse with Node", () => {
  for (const file of ["s3-inventory-form/app.js", "aws-inventory-backend/index.mjs"]) {
    const result = spawnSync(process.execPath, ["--check", join(root, file)], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr || `syntax check failed for ${file}`);
  }
});

test("n8n workflow exports are valid JSON without personal Gmail", () => {
  const workflowFiles = [
    "n8n_inventory_checkout_email_import.json",
    "n8n_supply_inventory_import.json",
    "n8n_diagnostic_import.json"
  ];

  for (const file of workflowFiles) {
    const parsed = JSON.parse(read(file));
    assert.ok(parsed.name, `${file} should include a workflow name`);
    assert.ok(Array.isArray(parsed.nodes), `${file} should include nodes`);
    const raw = JSON.stringify(parsed);
    assert.equal(raw.toLowerCase().includes("blakmarigold@gmail.com"), false, `${file} still contains personal Gmail`);
  }
});

test("frontend uses placeholder ops email and no local Windows user path", () => {
  const appJs = read("s3-inventory-form/app.js");
  const formReadme = read("s3-inventory-form/README.md");

  assert.match(appJs, /EMAIL_FALLBACK_TO\s*=\s*"YOUR_OPS_INBOX@example\.com"/);
  assert.equal(appJs.toLowerCase().includes("blakmarigold@gmail.com"), false);
  assert.equal(formReadme.includes("C:\\Users"), false);
  assert.equal(formReadme.toLowerCase().includes("blakm"), false);
});

test("checkout form markup includes required controls", () => {
  const html = read("s3-inventory-form/index.html");
  assert.match(html, /id="checkout-form"/);
  assert.match(html, /id="technician"/);
  assert.match(html, /id="submit-button"/);
  assert.match(html, /id="confirmation-view"/);
});

test("backend package metadata is present", () => {
  const pkg = JSON.parse(read("aws-inventory-backend/package.json"));
  assert.equal(pkg.type, "module");
  assert.ok(pkg.dependencies?.["@aws-sdk/client-dynamodb"]);
  assert.ok(pkg.dependencies?.["@aws-sdk/client-secrets-manager"]);
  assert.ok(pkg.dependencies?.["@aws-sdk/client-sesv2"]);
});
