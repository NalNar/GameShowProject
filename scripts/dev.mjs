import { spawn } from 'node:child_process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const jobs = [
  ['API', ['run', 'dev:server']],
  ['WEB', ['run', 'dev:client']]
];
const children = jobs.map(([label, args]) => {
  const child = spawn(npm, args, { stdio: 'inherit', env: process.env });
  child.on('exit', (code) => {
    if (code && code !== 0) console.error(`[${label}] exited with code ${code}`);
  });
  return child;
});

console.log('\nOffice Life Simulator is starting.');
console.log('Web: http://localhost:5173');
console.log('API: http://localhost:4000/health');
console.log('Stop both services with Ctrl+C.\n');

const stop = () => {
  for (const child of children) if (!child.killed) child.kill('SIGTERM');
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
