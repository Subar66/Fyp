import { createProxyMiddleware, fixRequestBody } from 'http-proxy-middleware';
import { env } from '../config/env.js';

/**
 * Forwards /api/book/* and /api/shop/* to the PHP API, so the browser only ever talks to Node.
 * If the PHP service is not running, the client gets a clear JSON 502 instead of a hang.
 */
export function phpProxy() {
  return createProxyMiddleware({
    target: env.phpApiUrl,
    changeOrigin: true,
    proxyTimeout: 5000,
    pathRewrite: (path, req) => req.originalUrl.replace(/^\/api/, ''),
    on: {
      proxyReq: fixRequestBody, // express.json() already consumed the body, so re-send it
      error: (_err, _req, res) => {
        if (typeof res.writeHead !== 'function') return;
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'PHP service unavailable (Book/Shop). Is it running?' }));
      },
    },
  });
}
