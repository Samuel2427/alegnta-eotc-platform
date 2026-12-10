import fs from 'node:fs';
import path from 'node:path';
import { createApp } from './app.js';

const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

const PORT = Number(process.env.PORT) || 4000;
const { app } = createApp();

app.listen(PORT, () => {
  const mode = process.env.CHAPA_SECRET_KEY?.trim() ? 'LIVE_CHAPA' : 'SANDBOX';
  console.log(`Alegnta EOTC API listening on http://localhost:${PORT} (Payments: ${mode})`);
});
