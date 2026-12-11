// On Vercel there is no long-running server.js, so the Express API runs here as a
// serverless function for every /api/* request. Locally, server.js answers /api first
// and this file is never reached.
import { createApiApp, apiErrorHandler } from '../../src/server/app.js';

const app = createApiApp();
app.use(apiErrorHandler);

export const config = {
  api: {
    bodyParser: false, // Express parses the body itself
    externalResolver: true // Express sends the response
  }
};

export default function handler(req, res) {
  return app(req, res);
}
