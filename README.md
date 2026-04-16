# SQLite and Node.js Backend Project

This project implements a backend system for managing Students, Courses, and Enrollments using Node.js, Express, and sql.js (a JavaScript SQLite implementation).

## Setup

1. Ensure Node.js is installed on your system.
2. Navigate to the project directory: `cd d:\desktop\webd\sqkl`
3. Install dependencies: `npm install`

## Running the Server

- Start the server: `npm start`
- The server will run on `http://localhost:5000`

## API Endpoints

### Students
- `POST /students` - Add a student (body: { "name": "string", "email": "string" })
- `GET /students` - Get all students
- `DELETE /students/:id` - Delete a student by ID

### Courses
- `POST /courses` - Add a course (body: { "title": "string", "description": "string" })
- `GET /courses` - Get all courses
- `DELETE /courses/:id` - Delete a course by ID

### Enrollments
- `POST /enroll` - Enroll a student in a course (body: { "student_id": number, "course_id": number })
- `GET /enrollments` - Get all enrollments with student name and course title (JOIN)
- `DELETE /enrollments/:id` - Delete an enrollment by ID

### SQL Query Endpoints
- `GET /queries/enrollments` - List all enrollments with student name and course title
- `GET /queries/course-count` - Count number of students per course
- `GET /queries/students-not-enrolled` - Find students not enrolled in any course

## SQL Queries

The following SQL queries are implemented in the code:

1. List all enrollments with student name and course title:
   ```sql
   SELECT s.name AS student_name, c.title AS course_title
   FROM enrollments e
   JOIN students s ON e.student_id = s.id
   JOIN courses c ON e.course_id = c.id
   ```

2. Count number of students per course:
   ```sql
   SELECT c.title, COUNT(e.student_id) AS student_count
   FROM courses c
   LEFT JOIN enrollments e ON c.id = e.course_id
   GROUP BY c.id, c.title
   ```

3. Find students not enrolled in any course:
   ```sql
   SELECT s.name
   FROM students s
   LEFT JOIN enrollments e ON s.id = e.student_id
   WHERE e.student_id IS NULL
   ```

## Testing

Use Postman or curl to test the APIs.

Example curl commands:

- Add student: `curl -X POST http://localhost:5000/students -H "Content-Type: application/json" -d '{"name":"John Doe","email":"john@example.com"}'`
- Get students: `curl http://localhost:5000/students`
- Delete student: `curl -X DELETE http://localhost:5000/students/1`
- Add course: `curl -X POST http://localhost:5000/courses -H "Content-Type: application/json" -d '{"title":"Math 101","description":"Basic Mathematics"}'`
- Get courses: `curl http://localhost:5000/courses`
- Delete course: `curl -X DELETE http://localhost:5000/courses/1`
- Enroll: `curl -X POST http://localhost:5000/enroll -H "Content-Type: application/json" -d '{"student_id":1,"course_id":1}'`
- Get enrollments: `curl http://localhost:5000/enrollments`
- Delete enrollment: `curl -X DELETE http://localhost:5000/enrollments/1`
- Query enrollments with join: `curl http://localhost:5000/queries/enrollments`
- Count students per course: `curl http://localhost:5000/queries/course-count`
- Students not enrolled: `curl http://localhost:5000/queries/students-not-enrolled`

## Database

Data is stored in `database.db` file in the project root.

Tables:
- `students`: id, name, email
- `courses`: id, title, description
- `enrollments`: id, student_id, course_id