import { spawn } from 'node:child_process';

const spawnOpts = {
  stdio: 'inherit',
  shell: process.platform === 'win32',
};

const children = [
  spawn('npm', ['--workspace', '@dichualanh/server', 'run', 'dev'], spawnOpts),
  spawn('npm', ['--workspace', '@dichualanh/web', 'run', 'dev'], spawnOpts),
];

function shutdown(signal) {
  for (const child of children) {
    if (!child.killed) {
      child.kill(signal);
    }
  }
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
