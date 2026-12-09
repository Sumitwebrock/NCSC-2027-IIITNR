import dotenv from 'dotenv';
dotenv.config();

const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_PROD = NODE_ENV === 'production';

// Dev-only fallbacks. In production these MUST come from the environment.
const DEV_JWT_SECRET = 'dev-only-jwt-secret-change-me';
const DEV_JWT_REFRESH_SECRET = 'dev-only-refresh-secret-change-me';

function required(name: string, devFallback: string): string {
  const value = process.env[name];
  if (value && value.length > 0) {
    if (IS_PROD && value.length < 32) {
      throw new Error(`[config] ${name} must be at least 32 characters in production.`);
    }
    return value;
  }
  if (IS_PROD) {
    throw new Error(`[config] ${name} is required in production. Set it in the environment.`);
  }
  return devFallback;
}

export const ENV = {
  PORT: parseInt(process.env.PORT || '5001', 10),
  NODE_ENV,
  IS_PROD,
  JWT_SECRET: required('JWT_SECRET', DEV_JWT_SECRET),
  JWT_REFRESH_SECRET: required('JWT_REFRESH_SECRET', DEV_JWT_REFRESH_SECRET),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '8h',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  // Comma-separated list of allowed browser origins, e.g. "https://ncsc.iiitnr.edu.in"
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  // Demo conveniences (fixed TOTP 123456 etc.). Never enable for a live event.
  DEMO_MODE: process.env.DEMO_MODE === 'true' && !IS_PROD,
  // Number of reverse proxies (nginx) in front of the app, for correct client IPs.
  TRUST_PROXY: parseInt(process.env.TRUST_PROXY || (IS_PROD ? '1' : '0'), 10),
  HOST_INSTITUTE: process.env.HOST_INSTITUTE || 'IIIT Naya Raipur',
  EVENT_NAME: process.env.EVENT_NAME || 'National Child Science Congress 2026',
  ID_CARD_PREFIX: process.env.ID_CARD_PREFIX || 'NCSC'
};

if (process.env.DEMO_MODE === 'true' && IS_PROD) {
  console.warn('[config] DEMO_MODE=true ignored because NODE_ENV=production.');
}
