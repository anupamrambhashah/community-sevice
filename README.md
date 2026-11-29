# Digital Learning Student Progress Monitoring

## Run the backend

1. In `backend`, install dependencies with `npm install`.
2. Create `backend/.env` and set your MongoDB connection string:

   ```text
   MONGO_URI=your_mongodb_connection_string
   PORT=5000
   ```

3. Start the API with `npm run dev`. It will be available at
   `http://localhost:5000/api/students`.

## Run the frontend

From the project root, install dependencies with `npm ci` and run
`npm run dev`. Vite proxies local `/api` requests to `http://localhost:5000`.
For a production build, set `VITE_API_URL` to the complete student API URL
(for example, `https://your-service.onrender.com/api/students`).

## Student API

- `GET /api/students` — list students
- `GET /api/students/:id` — retrieve one student
- `POST /api/students` — add a student
- `PUT /api/students/:id` — update student details or attendance
- `DELETE /api/students/:id` — delete a student

Student records require `name`, `age`, `className`, `marks` (0–100), and
`status` (`Present` or `Absent`).
The optional `goalMarks` field stores an academic target from 0 to 100.

## Portal features

- The dashboard calculates student totals, average marks, and attendance from
  records returned by the student API. Performance, class marks, and attendance
  charts use the same live records; recent activity appears when API timestamps
  are available.
- The student directory supports name search, class filtering, marks sorting,
  add/edit/delete actions, and a detail view for each student.
- Performance alerts list records strictly below a teacher-adjustable marks
  threshold (default 60%). This rule is a review aid, not a diagnosis or
  prediction; records without valid marks are excluded.
- Class analytics report student counts and valid-mark averages, highs, and
  lows. Records without a class are grouped under “Unassigned”; missing marks
  are excluded from mark summaries.
- Individual student reports include the current profile fields, can be printed
  or exported as CSV, and clarify that attendance is the current recorded status
  rather than attendance history.
- Academic targets are optional `goalMarks` values stored with each student.
  The goals page compares targets with current marks and supports removing a
  target.
- The API validates required text, whole-number ages, marks, and attendance
  status and optional goal marks before writing records. Student data remains
  in MongoDB; existing records need no migration because goals are optional.
- Charts use Recharts. No new environment variables are required; configure
  `MONGO_URI`, `PORT`, `FRONTEND_URL`, and `VITE_API_URL` as described above and
  in [DEPLOYMENT.md](./DEPLOYMENT.md).

The login screen is a demo navigation screen; this project does not implement
authentication. Keep real database credentials in ignored `.env` files.

See [DEPLOYMENT.md](./DEPLOYMENT.md) for Render and Vercel configuration.
