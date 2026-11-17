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

From the project root, install dependencies with `npm install` and run
`npm run dev`. The frontend uses `http://localhost:5000/api/students` by
default. Set `VITE_API_URL` in a local frontend `.env` file to override it.

## Student API

- `GET /api/students` — list students
- `GET /api/students/:id` — retrieve one student
- `POST /api/students` — add a student
- `PUT /api/students/:id` — update student details or attendance
- `DELETE /api/students/:id` — delete a student

Student records require `name`, `age`, `className`, `marks` (0–100), and
`status` (`Present` or `Absent`).

The login screen is a demo navigation screen; this project does not implement
authentication. Keep real database credentials in ignored `.env` files.
