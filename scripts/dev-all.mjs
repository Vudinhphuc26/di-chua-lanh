import { spawn } from 'node:child_process';

const children = [
  spawn('npm', ['--workspace', '@dichualanh/server', 'run', 'dev'], {
    stdio: 'inherit',
  }),
  spawn('npm', ['--workspace', '@dichualanh/web', 'run', 'dev'], {
    stdio: 'inherit',
  }),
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
