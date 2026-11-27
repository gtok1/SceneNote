/* global __dirname */
const { readdirSync } = require("node:fs");
const { resolve } = require("node:path");
const { spawn } = require("node:child_process");

function discoverTests(root) {
  const files = new Set();
  const visit = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = resolve(directory, entry.name);
      if (entry.isDirectory() && !["node_modules", ".git"].includes(entry.name)) visit(path);
      else if (entry.isFile() && entry.name.endsWith(".test.ts")) files.add(path);
    }
  };
  for (const directory of ["src", "scripts", "supabase/functions"]) visit(resolve(root, directory));
  if (!files.size) throw new Error("No .test.ts files found in src, scripts or supabase/functions");
  return [...files].sort();
}

function run() {
  const root = resolve(__dirname, "..");
  let files;
  try {
    files = discoverTests(root);
  } catch (error) {
    console.error(`Test discovery failed: ${error.message}`);
    process.exitCode = 1;
    return;
  }
  const child = spawn(
    process.execPath,
    ["--import", "tsx", "--test", ...process.argv.slice(2), ...files],
    {
      cwd: root,
      stdio: "inherit"
    }
  );
  const signals = ["SIGINT", "SIGTERM"];
  const handlers = signals.map((signal) => () => child.kill(signal));
  for (let i = 0; i < signals.length; i++) process.once(signals[i], handlers[i]);
  const cleanup = () => signals.forEach((signal, i) => process.removeListener(signal, handlers[i]));
  child.once("error", (error) => {
    cleanup();
    console.error(`Test runner failed: ${error.message}`);
    process.exitCode = 1;
  });
  child.once("exit", (code, signal) => {
    cleanup();
    if (signal) process.kill(process.pid, signal);
    else process.exitCode = code ?? 1;
  });
}

module.exports = { discoverTests };
if (require.main === module) run();
