require('dotenv').config();
const express = require('express');
const cors = require('cors');
const dns = require('dns');
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

// Middleware to parse POST form data
app.use(express.urlencoded({ extended: false }));

// Static files
app.use('/public', express.static(`${process.cwd()}/public`));

// Home page
app.get('/', function (req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Storage for URLs (in-memory "database")
let urlDatabase = {};
let counter = 1;

// POST endpoint for shortening URLs
app.post('/api/shorturl', (req, res) => {
  const originalUrl = req.body.url;

  let urlObj;
  try {
    urlObj = new URL(originalUrl);
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }

  // URL must start with http or https
  if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
    return res.json({ error: 'invalid url' });
  }

  // DNS lookup to validate hostname
  dns.lookup(urlObj.hostname, (err) => {
    if (err) {
      return res.json({ error: 'invalid url' });
    }

    // Check if URL already stored
    for (let key in urlDatabase) {
      if (urlDatabase[key] === originalUrl) {
        return res.json({ original_url: originalUrl, short_url: Number(key) });
      }
    }

    const shortId = counter++;
    urlDatabase[shortId] = originalUrl;

    res.json({
      original_url: originalUrl,
      short_url: shortId,
    });
  });
});

// Redirect endpoint
app.get('/api/shorturl/:shortid', (req, res) => {
  const id = req.params.shortid;
  const originalUrl = urlDatabase[id];

  if (!originalUrl) {
    return res.json({ error: 'invalid url' });
  }

  res.redirect(originalUrl);
});

// Start server
app.listen(port, function () {
  console.log(`Listening on port ${port}`);
});
