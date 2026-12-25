const { spawn } = require("node:child_process");

const isWindows = process.platform === "win32";

const services = [
  { name: "server", script: "dev:server" },
  { name: "web", script: "dev:web" },
];

const children = [];
let shuttingDown = false;

function prefixStream(stream, label, target) {
  let buffer = "";
  stream.on("data", (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (line.length > 0) {
        target.write(`[${label}] ${line}\n`);
      }
    }
  });
  stream.on("end", () => {
    if (buffer.length > 0) {
      target.write(`[${label}] ${buffer}\n`);
    }
  });
}

function killChild(child) {
  if (!child.pid || child.killed) {
    return;
  }

  if (isWindows) {
    spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
    });
  } else {
    child.kill("SIGTERM");
  }
}

function shutdown(exitCode = 0) {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;

  for (const child of children) {
    killChild(child);
  }

  setTimeout(() => {
    process.exit(exitCode);
  }, 400).unref();
}

for (const service of services) {
  const cmd = isWindows ? "cmd.exe" : "npm";
  const args = isWindows
    ? ["/d", "/s", "/c", `npm.cmd run ${service.script}`]
    : ["run", service.script];

  const child = spawn(cmd, args, {
    stdio: ["ignore", "pipe", "pipe"],
  });

  if (child.stdout) {
    prefixStream(child.stdout, service.name, process.stdout);
  }
  if (child.stderr) {
    prefixStream(child.stderr, service.name, process.stderr);
  }

  child.on("exit", (code) => {
    if (!shuttingDown && code !== 0) {
      console.error(`[dev] ${service.name} exited with code ${code ?? 1}`);
      shutdown(code ?? 1);
    }
  });

  children.push(child);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
