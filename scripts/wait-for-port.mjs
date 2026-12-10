// Usage: node scripts/wait-for-port.mjs 54329 [timeoutSeconds]
import net from 'node:net';
const port = Number(process.argv[2]);
const deadline = Date.now() + Number(process.argv[3] || 60) * 1000;
const tryOnce = () => {
  const s = net.connect(port, '127.0.0.1');
  s.on('connect', () => {
    s.end();
    process.exit(0);
  });
  s.on('error', () => {
    if (Date.now() > deadline) {
      console.error(`Port ${port} not ready`);
      process.exit(1);
    }
    setTimeout(tryOnce, 500);
  });
};
tryOnce();
