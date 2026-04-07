export function attachResponseHelpers(req, res, next) {
  res.sendOk = (payload = {}, status = 200) => {
    res.status(status).json({ ok: true, ...payload });
  };

  res.sendError = (status, message, code = 'REQUEST_ERROR', details) => {
    const errorPayload = {
      ok: false,
      error: {
        code,
        message,
        path: req.path
      }
    };

    if (details !== undefined) {
      errorPayload.error.details = details;
    }

    res.status(status).json(errorPayload);
  };

  next();
}
