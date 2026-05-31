import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const command = process.argv[2];

if (!command || !["validate", "push", "seed"].includes(command)) {
  console.error("Usage: node scripts/run-prisma-enterprise.mjs <validate|push|seed>");
  process.exit(1);
}

const rootDir = process.cwd();
const appDir = resolve(rootDir, "apps/web");
const schemaPath = resolve(appDir, "prisma/schema.prisma");
const envPath = resolve(appDir, ".env.postgres");

if (!existsSync(envPath)) {
  console.error("Missing apps/web/.env.postgres. Copy apps/web/.env.postgres.example first.");
  process.exit(1);
}

const parseEnvFile = (source) => {
  const values = {};

  for (const rawLine of source.split(/\r?\n/u)) {
    const line = rawLine.trim();

    if (!line || line.startsWith("#")) {
      continue;
    }

    const separatorIndex = line.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim();
    let value = line.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith("\"") && value.endsWith("\"")) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    values[key] = value;
  }

  return values;
};

const schemaSource = readFileSync(schemaPath, "utf8");
const enterpriseSchema = schemaSource.replace(
  'provider = "sqlite"',
  'provider = "postgresql"'
);
const envValues = parseEnvFile(readFileSync(envPath, "utf8"));
const tempDir = mkdtempSync(join(tmpdir(), "taskflow-kpi-prisma-"));
const tempSchemaPath = join(tempDir, "schema.postgres.prisma");

writeFileSync(tempSchemaPath, enterpriseSchema);

const prismaArgs =
  command === "validate"
    ? ["prisma", "validate", "--schema", tempSchemaPath]
    : command === "push"
      ? ["prisma", "db", "push", "--schema", tempSchemaPath]
      : ["prisma", "db", "seed"];

const result = spawnSync("npx", prismaArgs, {
  cwd: appDir,
  env: {
    ...process.env,
    ...envValues
  },
  stdio: "inherit",
  shell: process.platform === "win32"
});

rmSync(tempDir, {
  force: true,
  recursive: true
});

process.exit(result.status ?? 1);
