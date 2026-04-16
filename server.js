const express = require('express');
const initSqlJs = require('sql.js');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = 5000;
const DB_FILE = './database.db';

// Middleware
app.use(cors());
app.use(express.json());

// Initialize SQLite database
let db;
initSqlJs().then(SQL => {
  // Load database from file if exists
  let filebuffer;
  try {
    filebuffer = fs.readFileSync(DB_FILE);
  } catch (err) {
    // File doesn't exist, create new
  }
  db = new SQL.Database(filebuffer);

  // Create tables
  db.run(`CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    course_id INTEGER,
    FOREIGN KEY (student_id) REFERENCES students (id),
    FOREIGN KEY (course_id) REFERENCES courses (id)
  )`);

  console.log('Database initialized.');

  // Student APIs
  app.post('/students', (req, res) => {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }
    try {
      db.run('INSERT INTO students (name, email) VALUES (?, ?)', [name, email]);
      const id = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];
      fs.writeFileSync(DB_FILE, Buffer.from(db.export()));
      res.status(201).json({ id, name, email });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/students', (req, res) => {
    try {
      const result = db.exec('SELECT * FROM students');
      const rows = result[0] ? result[0].values.map(row => ({
        id: row[0],
        name: row[1],
        email: row[2]
      })) : [];
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/students/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (!id) {
      return res.status(400).json({ error: 'Student ID is required' });
    }
    try {
      db.run('DELETE FROM enrollments WHERE student_id = ?', [id]);
      db.run('DELETE FROM students WHERE id = ?', [id]);
      fs.writeFileSync(DB_FILE, Buffer.from(db.export()));
      res.json({ deletedStudentId: id });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Course APIs
  app.post('/courses', (req, res) => {
    const { title, description } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }
    try {
      db.run('INSERT INTO courses (title, description) VALUES (?, ?)', [title, description]);
      const id = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];
      fs.writeFileSync(DB_FILE, Buffer.from(db.export()));
      res.status(201).json({ id, title, description });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/courses', (req, res) => {
    try {
      const result = db.exec('SELECT * FROM courses');
      const rows = result[0] ? result[0].values.map(row => ({
        id: row[0],
        title: row[1],
        description: row[2]
      })) : [];
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/courses/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (!id) {
      return res.status(400).json({ error: 'Course ID is required' });
    }
    try {
      db.run('DELETE FROM enrollments WHERE course_id = ?', [id]);
      db.run('DELETE FROM courses WHERE id = ?', [id]);
      fs.writeFileSync(DB_FILE, Buffer.from(db.export()));
      res.json({ deletedCourseId: id });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Enrollment APIs
  app.post('/enroll', (req, res) => {
    const { student_id, course_id } = req.body;
    if (!student_id || !course_id) {
      return res.status(400).json({ error: 'Student ID and Course ID are required' });
    }
    try {
      db.run('INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)', [student_id, course_id]);
      const id = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];
      fs.writeFileSync(DB_FILE, Buffer.from(db.export()));
      res.status(201).json({ id, student_id, course_id });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/enrollments', (req, res) => {
    try {
      const result = db.exec(`
        SELECT e.id, s.name AS student_name, c.title AS course_title
        FROM enrollments e
        JOIN students s ON e.student_id = s.id
        JOIN courses c ON e.course_id = c.id
      `);
      const rows = result[0] ? result[0].values.map(row => ({
        id: row[0],
        student_name: row[1],
        course_title: row[2]
      })) : [];
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/enrollments/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (!id) {
      return res.status(400).json({ error: 'Enrollment ID is required' });
    }
    try {
      db.run('DELETE FROM enrollments WHERE id = ?', [id]);
      fs.writeFileSync(DB_FILE, Buffer.from(db.export()));
      res.json({ deletedEnrollmentId: id });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/queries/enrollments', (req, res) => {
    try {
      const result = db.exec(`
        SELECT s.name AS student_name, c.title AS course_title
        FROM enrollments e
        JOIN students s ON e.student_id = s.id
        JOIN courses c ON e.course_id = c.id
      `);
      const rows = result[0] ? result[0].values.map(row => ({
        student_name: row[0],
        course_title: row[1]
      })) : [];
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/queries/course-count', (req, res) => {
    try {
      const result = db.exec(`
        SELECT c.title, COUNT(e.student_id) AS student_count
        FROM courses c
        LEFT JOIN enrollments e ON c.id = e.course_id
        GROUP BY c.id, c.title
      `);
      const rows = result[0] ? result[0].values.map(row => ({
        title: row[0],
        student_count: row[1]
      })) : [];
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/queries/students-not-enrolled', (req, res) => {
    try {
      const result = db.exec(`
        SELECT s.name
        FROM students s
        LEFT JOIN enrollments e ON s.id = e.student_id
        WHERE e.student_id IS NULL
      `);
      const rows = result[0] ? result[0].values.map(row => ({
        name: row[0]
      })) : [];
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Additional SQL Queries
  function listEnrollments() {
    try {
      const result = db.exec(`
        SELECT s.name AS student_name, c.title AS course_title
        FROM enrollments e
        JOIN students s ON e.student_id = s.id
        JOIN courses c ON e.course_id = c.id
      `);
      const rows = result[0] ? result[0].values : [];
      console.log('Enrollments:', rows);
    } catch (err) {
      console.error(err.message);
    }
  }

  function countStudentsPerCourse() {
    try {
      const result = db.exec(`
        SELECT c.title, COUNT(e.student_id) AS student_count
        FROM courses c
        LEFT JOIN enrollments e ON c.id = e.course_id
        GROUP BY c.id, c.title
      `);
      const rows = result[0] ? result[0].values : [];
      console.log('Students per course:', rows);
    } catch (err) {
      console.error(err.message);
    }
  }

  function studentsNotEnrolled() {
    try {
      const result = db.exec(`
        SELECT s.name
        FROM students s
        LEFT JOIN enrollments e ON s.id = e.student_id
        WHERE e.student_id IS NULL
      `);
      const rows = result[0] ? result[0].values : [];
      console.log('Students not enrolled:', rows);
    } catch (err) {
      console.error(err.message);
    }
  }

  // Uncomment to run queries in console
  // listEnrollments();
  // countStudentsPerCourse();
  // studentsNotEnrolled();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Error initializing database:', err);
});