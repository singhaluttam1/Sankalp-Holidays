import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const repositoryRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const outputDirectory = mkdtempSync(join(tmpdir(), "sankalp-holidays-tests-"));
const testEntry = join(repositoryRoot, "tests/destination-package-foundation.test.ts");

try {
  const compiler = spawnSync(
    process.execPath,
    [
      join(repositoryRoot, "node_modules/typescript/lib/tsc.js"),
      "--ignoreConfig",
      testEntry,
      "--target",
      "ES2022",
      "--module",
      "NodeNext",
      "--moduleResolution",
      "NodeNext",
      "--strict",
      "--esModuleInterop",
      "--skipLibCheck",
      "--types",
      "node",
      "--outDir",
      outputDirectory,
      "--noEmit",
      "false",
      "--incremental",
      "false",
    ],
    { cwd: repositoryRoot, stdio: "inherit" },
  );

  if (compiler.error) {
    throw compiler.error;
  }
  if (compiler.status !== 0) {
    process.exitCode = compiler.status ?? 1;
  } else {
    const emittedTest = join(outputDirectory, "tests/destination-package-foundation.test.js");
    const nodePath = [join(repositoryRoot, "node_modules"), process.env.NODE_PATH]
      .filter(Boolean)
      .join(delimiter);
    const testRun = spawnSync(process.execPath, ["--test", emittedTest], {
      cwd: repositoryRoot,
      env: { ...process.env, NODE_PATH: nodePath },
      stdio: "inherit",
    });

    if (testRun.error) {
      throw testRun.error;
    }
    process.exitCode = testRun.status ?? 1;
  }
} finally {
  rmSync(outputDirectory, { recursive: true, force: true });
}
