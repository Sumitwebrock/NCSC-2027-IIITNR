/** Unknown /api routes answer JSON 404 instead of falling through to the portal pages. */
export function apiNotFound(_req, res) {
  res.status(404).json({ error: 'Not found' });
}

/** Last-resort error handler: never leak stack traces to clients. */
export function apiErrorHandler(err, _req, res, _next) {
  console.error('Unhandled error:', err);
  if (res.headersSent) return;
  const status = err?.type === 'entity.too.large' ? 413 : err?.status || 500;
  res.status(status).json({ error: status === 500 ? 'Internal server error' : err.message });
}
