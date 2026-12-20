const http = require('http');
const { URL } = require('url');
const { matchRoute } = require('./router');
const { sendJson, parseBody } = require('./utils');

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  const start = Date.now();
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${url.pathname} ${res.statusCode} - ${duration}ms`
    );
  });

  try {
    const route = matchRoute(req.method, url.pathname);

    if (!route.handler && route.allowed === null) {
      return sendJson(res, 404, {
        error: { status: 404, message: 'Route not found' },
      });
    }

    if (!route.handler && route.allowed) {
      return sendJson(
        res,
        405,
        { error: { status: 405, message: 'Method not allowed' } },
        { Allow: route.allowed.join(', ') }
      );
    }

    const ctx = { url, params: route.params || {}, body: null };

    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
      try {
        ctx.body = await parseBody(req);
      } catch (err) {
        const message =
          err.message === 'EMPTY_BODY'
            ? 'Request body is empty'
            : err.message === 'NOT_OBJECT'
            ? 'Request body must be a JSON object'
            : 'Invalid JSON';
        return sendJson(res, 400, {
          error: { status: 400, message: 'Validation failed', details: [message] },
        });
      }
    }

    await route.handler(req, res, ctx);
  } catch (err) {
    console.error('Unhandled error:', err);
    if (!res.headersSent) {
      sendJson(res, 500, {
        error: { status: 500, message: 'Internal server error' },
      });
    }
  }
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});