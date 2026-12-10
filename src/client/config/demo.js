// Demo conveniences (prefilled logins, fixed TOTP hint, role switcher).
// On in `next dev`, or when built with NEXT_PUBLIC_DEMO_MODE=true. Off in production builds.
export const DEMO_MODE = process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

/** Returns the value only in demo mode, otherwise an empty string. */
export const demoValue = (value) => (DEMO_MODE ? value : '');
