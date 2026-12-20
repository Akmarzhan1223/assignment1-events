const crypto = require('crypto');
const storage = require('./storage');
const { validateFields } = require('./validate');
const { sendJson, sendNoContent } = require('./utils');

const RESOURCE = 'events';
const FILTER_FIELD = 'city';

async function getInfo(req, res, ctx) {
  sendJson(res, 200, {
    data: {
      fullName: 'Akmarzhan Nurtas',
      group: 'SE-2538',
      variant: 5,
      resource: 'Events',
      endpoints: [
        'GET /',
        'GET /api/events',
        'GET /api/events?city=<value>',
        'GET /api/events/:id',
        'POST /api/events',
        'PUT /api/events/:id',
        'PATCH /api/events/:id',
        'DELETE /api/events/:id',
      ],
    },
  });
}

async function listEvents(req, res, ctx) {
  const all = await storage.readAll();
  const filterValue = ctx.url.searchParams.get(FILTER_FIELD);
  const data = filterValue
    ? all.filter(
        (r) =>
          typeof r[FILTER_FIELD] === 'string' &&
          r[FILTER_FIELD].toLowerCase() === filterValue.toLowerCase()
      )
    : all;
  sendJson(res, 200, { count: data.length, data });
}

async function getEvent(req, res, ctx) {
  const all = await storage.readAll();
  const record = all.find((r) => r.id === ctx.params.id);
  if (!record) {
    return sendJson(res, 404, {
      error: { status: 404, message: 'Record not found' },
    });
  }
  sendJson(res, 200, { data: record });
}

async function createEvent(req, res, ctx) {
  const body = ctx.body;
  const errors = validateFields(body, { partial: false });
  if (errors.length) {
    return sendJson(res, 400, {
      error: { status: 400, message: 'Validation failed', details: errors },
    });
  }

  const now = new Date().toISOString();
  const record = {
    id: crypto.randomUUID(),
    title: body.title,
    city: body.city,
    date: body.date,
    capacity: body.capacity,
    createdAt: now,
    updatedAt: now,
  };

  const all = await storage.readAll();
  all.push(record);
  await storage.writeAll(all);

  sendJson(
    res,
    201,
    { data: record },
    { Location: `/api/${RESOURCE}/${record.id}` }
  );
}

async function replaceEvent(req, res, ctx) {
  const all = await storage.readAll();
  const index = all.findIndex((r) => r.id === ctx.params.id);
  if (index === -1) {
    return sendJson(res, 404, {
      error: { status: 404, message: 'Record not found' },
    });
  }

  const body = ctx.body;
  const errors = validateFields(body, { partial: false });
  if (errors.length) {
    return sendJson(res, 400, {
      error: { status: 400, message: 'Validation failed', details: errors },
    });
  }

  const existing = all[index];
  const updated = {
    id: existing.id,
    title: body.title,
    city: body.city,
    date: body.date,
    capacity: body.capacity,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  all[index] = updated;
  await storage.writeAll(all);
  sendJson(res, 200, { data: updated });
}

async function patchEvent(req, res, ctx) {
  const all = await storage.readAll();
  const index = all.findIndex((r) => r.id === ctx.params.id);
  if (index === -1) {
    return sendJson(res, 404, {
      error: { status: 404, message: 'Record not found' },
    });
  }

  const body = ctx.body;
  const errors = validateFields(body, { partial: true });
  if (errors.length) {
    return sendJson(res, 400, {
      error: { status: 400, message: 'Validation failed', details: errors },
    });
  }

  const existing = all[index];
  const updated = { ...existing, updatedAt: new Date().toISOString() };
  for (const field of ['title', 'city', 'date', 'capacity']) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      updated[field] = body[field];
    }
  }

  all[index] = updated;
  await storage.writeAll(all);
  sendJson(res, 200, { data: updated });
}

async function deleteEvent(req, res, ctx) {
  const all = await storage.readAll();
  const index = all.findIndex((r) => r.id === ctx.params.id);
  if (index === -1) {
    return sendJson(res, 404, {
      error: { status: 404, message: 'Record not found' },
    });
  }
  all.splice(index, 1);
  await storage.writeAll(all);
  sendNoContent(res);
}

module.exports = {
  getInfo,
  listEvents,
  getEvent,
  createEvent,
  replaceEvent,
  patchEvent,
  deleteEvent,
};