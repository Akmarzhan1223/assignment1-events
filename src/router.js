const handlers = require('./handlers');
const { sendJson } = require('./utils');

function matchRoute(method, pathname) {
  if (pathname === '/' && method === 'GET') {
    return { handler: handlers.getInfo, allowed: ['GET'] };
  }

  if (pathname === '/api/events') {
    const allowed = ['GET', 'POST'];
    if (method === 'GET') return { handler: handlers.listEvents, allowed };
    if (method === 'POST') return { handler: handlers.createEvent, allowed };
    return { handler: null, allowed };
  }

  const idMatch = pathname.match(/^\/api\/events\/([^/]+)$/);
  if (idMatch) {
    const allowed = ['GET', 'PUT', 'PATCH', 'DELETE'];
    const params = { id: decodeURIComponent(idMatch[1]) };
    if (method === 'GET') return { handler: handlers.getEvent, params, allowed };
    if (method === 'PUT') return { handler: handlers.replaceEvent, params, allowed };
    if (method === 'PATCH') return { handler: handlers.patchEvent, params, allowed };
    if (method === 'DELETE') return { handler: handlers.deleteEvent, params, allowed };
    return { handler: null, params, allowed };
  }

  return { handler: null, allowed: null };
}

module.exports = { matchRoute };