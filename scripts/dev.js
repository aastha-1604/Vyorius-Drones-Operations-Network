// Launch both processes with one command; stop both with Ctrl+C.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const vite = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url));
const children = [
  spawn(process.execPath, ['--watch', 'backend/server.js'], { cwd: root, stdio: 'inherit' }),
  spawn(process.execPath, [vite, '--config', 'frontend/vite.config.ts'], { cwd: root, stdio: 'inherit' })
];
let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  children.forEach(child => child.kill());
  process.exitCode = code;
}
children.forEach(child => {
  child.on('exit', code => stop(code ?? 0));
  child.on('error', error => { console.error(error); stop(1); });
});
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
