import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import process from "node:process";

const input = JSON.parse(readFileSync(0, "utf8"));
const path = input.tool_input?.file_path ?? "";

if (!/\.(ts|tsx|js|mjs|cjs)$/.test(path) || !existsSync(path)) process.exit(0);

const result = spawnSync("pnpm", ["exec", "eslint", "--fix", "--no-warn-ignored", path], { encoding: "utf8", cwd: process.env.CLAUDE_PROJECT_DIR });
if (result.status !== 0) {
  process.stderr.write(result.stdout + result.stderr);
  process.exit(2);
}
