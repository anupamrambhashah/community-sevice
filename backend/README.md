# Student API

The Express API connects to MongoDB through Mongoose. Keep the connection
string in `backend/.env` for local development or in the backend host's secret
environment settings; never put it in frontend configuration.

## Run and test

From `backend/`:

```sh
npm ci
npm start
npm test
```

Set `MONGO_URI` before starting. `PORT` is optional and defaults to `5000`.
Set `FRONTEND_URL` to the exact Vercel origin; multiple allowed origins may be
comma-separated. Localhost origins are accepted outside production.

The automated API tests use an isolated in-memory model stub and do not connect
to or modify MongoDB data.

## Routes

| Method and path | Description |
| --- | --- |
| `GET /health` | Returns 200 when MongoDB is connected, otherwise 503 |
| `GET /api/students` | Returns `{ success, count, students }` |
| `GET /api/students/:id` | Returns one student, or 404 |
| `POST /api/students` | Creates a student and returns 201 |
| `PUT /api/students/:id` | Updates supplied student fields |
| `PATCH /api/students/:id` | Partial-update alias for `PUT` |
| `DELETE /api/students/:id` | Deletes the requested student |

Student creation requires:

- `name`: trimmed string, 1–100 characters
- `age`: whole number of at least 1
- `className`: trimmed string, 1–100 characters
- `marks`: number from 0 to 100
- `status`: `Present` or `Absent`

`goalMarks` is optional and accepts `null` or a number from 0 to 100. Supplying
`null` on an update removes the goal. Updates may include only fields supported
by the student schema. Unknown fields are ignored so clients may continue to
send full records; if an update contains no supported fields, it is rejected.

Errors use JSON responses with `success: false` and a safe message. Validation
errors include field-level details without echoing submitted values. MongoDB
connection strings and internal database errors are not returned to clients.
