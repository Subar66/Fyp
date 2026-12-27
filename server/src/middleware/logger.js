/** Prints one line for each request, for example: POST /api/auth/login 200 85 ms */
export function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start} ms`);
  });
  next();
}
