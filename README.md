# Assignment 1 — Events API (Variant 5)

## Student Information

- Full name: Akmarzhan Nurtas
- Group: SE-2538
- Variant: 5 — Events (/api/events)
- Resource fields: title (string), city (string), date (YYYY-MM-DD), capacity (integer > 0)
- Filter field: city

## Project Description

A small REST-style JSON API built with pure Node.js (no Express or any other framework). Data is persisted in a JSON file using fs/promises and async/await. The server supports full CRUD operations, filtering, validation, proper status codes, and request logging.

## Installation and Running

npm install
npm start
npm run dev

The server listens on process.env.PORT or 3000 by default.

PORT=4000 npm start


## Endpoints

| Method | Path | Description | Success | Errors |
|--------|------|-------------|---------|--------|
| GET | / | API info (name, group, variant, endpoints) | 200 | — |
| GET | /api/events | List all events; optional ?city=<value> filter (case-insensitive exact match) | 200 | — |
| GET | /api/events/:id | Get one event by id | 200 | 404 |
| POST | /api/events | Create a new event | 201 + Location header | 400 |
| PUT | /api/events/:id | Replace an event (all required fields must be sent) | 200 | 400, 404 |
| PATCH | /api/events/:id | Update only the fields sent; refreshes updatedAt | 200 | 400, 404 |
| DELETE | /api/events/:id | Delete an event | 204 (empty body) | 404 |
| Any | Unknown path | — | — | 404 |
| Unsupported | Known path | — | — | 405 + Allow header |
| Any | Any | Unexpected server error | — | 500 |

Every JSON response has Content-Type: application/json; charset=utf-8.

### Response Format

- One record: { "data": { ... } }
- List: { "count": 2, "data": [ ... ] }
- Error: { "error": { "status": 400, "message": "Validation failed", "details": ["..."] } }
  (details appears only for validation errors)

## curl Examples

### GET / — API info

curl http://localhost:3000/

### GET /api/events — list all

curl http://localhost:3000/api/events

### GET /api/events?city=astana — filter by city

curl "http://localhost:3000/api/events?city=astana"

### GET /api/events/:id — get one

curl http://localhost:3000/api/events/a1b2c3d4-1111-4aaa-8bbb-000000000001

### POST /api/events — create

curl -X POST http://localhost:3000/api/events -H "Content-Type: application/json" -d '{"title":"Dev Conf","city":"Astana","date":"2027-07-01","capacity":150}'

### PUT /api/events/:id — replace

curl -X PUT http://localhost:3000/api/events/a1b2c3d4-1111-4aaa-8bbb-000000000001 -H "Content-Type: application/json" -d '{"title":"Dev Conf 2","city":"Almaty","date":"2027-07-02","capacity":200}'

### PATCH /api/events/:id — partial update

curl -X PATCH http://localhost:3000/api/events/a1b2c3d4-1111-4aaa-8bbb-000000000001 -H "Content-Type: application/json" -d '{"capacity":250}'

### DELETE /api/events/:id — delete

curl -X DELETE http://localhost:3000/api/events/a1b2c3d4-1111-4aaa-8bbb-000000000001

## AI Usage Statement

AI tools (ChatGPT) were used for code review, debugging assistance, and README drafting. All code was written, tested, and understood by the author.