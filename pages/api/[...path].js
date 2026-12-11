// On Vercel there is no long-running server.js, so the Express API runs here as a
// serverless function for every /api/* request. Locally, server.js answers /api first
// and this file is never reached.

export const config = {
  api: {
    bodyParser: false, // Express parses the body itself
    externalResolver: true // Express sends the response
  }
};

let appPromise = null;

// Load the API on first use. If required settings (JWT_SECRET, DATABASE_URL, ...) are
// missing, answer with a clear message instead of crashing the whole function.
function getApp() {
  if (!appPromise) {
    appPromise = import('../../src/server/app.js').then(({ createApiApp, apiErrorHandler }) => {
      const app = createApiApp();
      app.use(apiErrorHandler);
      return app;
    });
  }
  return appPromise;
}

export default async function handler(req, res) {
  let app;
  try {
    app = await getApp();
  } catch (err) {
    appPromise = null;
    console.error('[api] failed to start:', err);
    const missingDb = !process.env.DATABASE_URL;
    return res.status(503).json({
      error: 'Server is not configured yet.',
      detail: missingDb ? `${err.message} DATABASE_URL is also not set.` : err.message
    });
  }
  return app(req, res);
}
