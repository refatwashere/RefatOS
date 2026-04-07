export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const code = err.code || (status >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR');

  if (status >= 500) {
    console.error('[RefatOS API Error]', err);
  }

  res.status(status).json({
    ok: false,
    error: {
      code,
      message: err.message || 'Internal server error',
      path: req.path
    }
  });
}
