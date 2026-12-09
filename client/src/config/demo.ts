// Demo conveniences (prefilled logins, fixed TOTP hint, role switcher).
// On in `vite dev`, or when built with VITE_DEMO_MODE=true. Off in production builds.
export const DEMO_MODE: boolean =
  import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === 'true';

/** Returns the value only in demo mode, otherwise an empty string. */
export const demoValue = (value: string): string => (DEMO_MODE ? value : '');
