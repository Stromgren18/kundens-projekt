import { afterEach, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const workflow = readFileSync(".github/workflows/supabase-keep-alive.yml", "utf8");
const script = workflow.split("        run: |\n")[1]?.replace(/^          /gm, "");
const dirs: string[] = [];

afterEach(() => dirs.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true })));

function run(url: string, key: string, fail = false) {
  if (!script) throw new Error("Workflow run block missing");
  const dir = mkdtempSync(join(tmpdir(), "keep-alive-test-"));
  dirs.push(dir);
  const log = join(dir, "calls");
  writeFileSync(join(dir, "curl"), `#!/bin/bash\nprintf '%s\\n' "$*" >> "$CURL_LOG"\nexit ${fail ? 22 : 0}\n`, { mode: 0o700 });
  const execute = () => execFileSync("bash", ["-c", script], {
    env: { ...process.env, PATH: `${dir}:${process.env["PATH"] ?? ""}`, SUPA_URL: url, SUPA_KEY: key, CURL_LOG: log },
    stdio: "pipe",
  });
  return { execute, log };
}

describe("GitHub Supabase keep-alive", () => {
  it("sends three body-free read requests without printing credentials", () => {
    const { execute, log } = run("https://example.supabase.co", "sb_publishable_test");
    expect(execute().toString()).not.toContain("sb_publishable_test");
    const calls = readFileSync(log, "utf8").trim().split("\n");
    expect(calls).toHaveLength(3);
    for (const call of calls) {
      expect(call).toContain("--head");
      expect(call).toContain("--output /dev/null");
      expect(call).toContain("/rest/v1/projects?select=id&limit=1");
      expect(call).not.toContain("Authorization");
    }
  });
  it("fails rather than reporting success when the database cannot be reached", () => {
    expect(run("https://example.supabase.co", "sb_publishable_test", true).execute).toThrow();
  });
  it("rejects missing configuration and secret keys", () => {
    expect(run("", "").execute).toThrow();
    expect(run("https://example.supabase.co", "sb_secret_test").execute).toThrow();
    expect(run("http://example.supabase.co", "sb_publishable_test").execute).toThrow();
    const serviceRole = `header.${Buffer.from(JSON.stringify({ role: "service_role" })).toString("base64url")}.signature`;
    expect(run("https://example.supabase.co", serviceRole).execute).toThrow();
  });
  it("accepts a legacy anon key without adding a bearer header", () => {
    const anon = `header.${Buffer.from(JSON.stringify({ role: "anon" })).toString("base64url")}.signature`;
    const { execute, log } = run("https://example.supabase.co", anon);
    execute();
    expect(readFileSync(log, "utf8")).not.toContain("Authorization");
  });
});