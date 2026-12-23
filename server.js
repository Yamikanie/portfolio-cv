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

// Home route rendering the CV
app.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM projects ORDER BY display_order ASC, id DESC');
    res.render('index', { projects: result.rows });
  } catch (err) {
    console.error('Database error:', err);
    res.render('index', { projects: [] });
  }
});

// Contact form endpoint
app.post('/contact', async (req, res) => {
  const { name, email, message } = req.body;
  try {
    await pool.query(
      'INSERT INTO messages (sender_name, sender_email, message) VALUES ($1, $2, $3)',
      [name, email, message]
    );
    res.status(200).json({ success: true, msg: 'Message sent!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, msg: 'Error saving message.' });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));