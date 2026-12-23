app.get('/about', (req, res) => {
  res.render('about');
});

app.get('/contact', (req, res) => {
  res.render('contact');
});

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

  try {
    await pool.query(
      `INSERT INTO projects (title, description, tech_stack, live_url, repo_url, display_order)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        title.trim(),
        description.trim(),
        (tech_stack || '').trim() || null,
        (live_url || '').trim() || null,
        (repo_url || '').trim() || null,
        Number.parseInt(display_order, 10) || 0,
      ]
    );
  } catch (err) {
    console.error('Insert project error:', err);
  }
  res.redirect('/dashboard');
});

app.post('/dashboard/projects/:id/delete', async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (Number.isInteger(id)) {
    try {
      await pool.query('DELETE FROM projects WHERE id = $1', [id]);
    } catch (err) {
      console.error('Delete project error:', err);
    }
  }
  res.redirect('/dashboard');
});