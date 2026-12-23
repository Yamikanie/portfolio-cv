const express = require('express');
const path = require('path');
const pool = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

app.get('/healthz', (req, res) => {
  res.status(200).send('ok');
});

// Home route
app.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM projects ORDER BY display_order ASC, id DESC'
    );
    res.render('index', { projects: result.rows, dbError: false });
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).render('index', { projects: [], dbError: true });
  }
});

// About page
app.get('/about', (req, res) => {
  res.render('about');
});

// Contact page
app.get('/contact', (req, res) => {
  res.render('contact');
});

// Contact form endpoint
app.post('/contact', async (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const message = (req.body.message || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, msg: 'All fields are required.' });
  }

  try {
    await pool.query(
      'INSERT INTO messages (sender_name, sender_email, message) VALUES (, , )',
      [name, email, message]
    );
    res.status(200).json({ success: true, msg: 'Message sent!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, msg: 'Error saving message.' });
  }
});

// Dashboard
app.get('/dashboard', async (req, res) => {
  try {
    const [projectsRes, messagesRes] = await Promise.all([
      pool.query('SELECT * FROM projects ORDER BY display_order ASC, id DESC'),
      pool.query('SELECT * FROM messages ORDER BY created_at DESC LIMIT 50'),
    ]);
    res.render('dashboard', {
      projects: projectsRes.rows,
      messages: messagesRes.rows,
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).render('dashboard', { projects: [], messages: [] });
  }
});

app.post('/dashboard/projects', async (req, res) => {
  const { title, description, tech_stack, live_url, repo_url, display_order } = req.body;
  if (!title || !description) return res.redirect('/dashboard');

  const sql =
    'INSERT INTO projects (title, description, tech_stack, live_url, repo_url, display_order) ' +
    'VALUES ($1, $2, $3, $4, $5, $6)';

  try {
    await pool.query(sql, [
      title.trim(),
      description.trim(),
      (tech_stack || '').trim() || null,
      (live_url || '').trim() || null,
      (repo_url || '').trim() || null,
      Number.parseInt(display_order, 10) || 0,
    ]);
  } catch (err) {
    console.error('Insert project error:', err);
  }
  res.redirect('/dashboard');
});

app.post('/dashboard/projects/:id/delete', async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (Number.isInteger(id)) {
    try {
      await pool.query('DELETE FROM projects WHERE id = ', [id]);
    } catch (err) {
      console.error('Delete project error:', err);
    }
  }
  res.redirect('/dashboard');
});

app.listen(PORT, () => console.log("Server running on port" ));
