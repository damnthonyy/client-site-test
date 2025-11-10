/* client-site/server.js */
const express = require('express');
const path    = require('path');
const app     = express();
const PORT    = 3131;

app.use(express.static(path.join(__dirname, 'public')));

// Route pour la page de blog principale
app.get('/blog', (_, res) =>
    res.sendFile(path.join(__dirname, 'public', 'blog-shell.html'))
);

// Articles individuels (DOIT ÊTRE AVANT /blog*)
app.get('/blog/:slug', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'blog', '[slug].html'));
});

app.listen(PORT, () =>
    console.log(`Client-site 🌐 on http://localhost:${PORT}`)
);
