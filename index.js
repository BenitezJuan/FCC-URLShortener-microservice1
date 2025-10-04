require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser'); 
const dns = require('dns');
const urlParser = require('url');
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));
app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function (req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

app.get('/api/hello', function (req, res) {
  res.json({ greeting: 'hello API' });
});



let urlDB = [];
let urlCount = 1;

app.post('/api/shorturl', function (req, res) {
  const origUrl = req.body.url;

  try {
    const parsedUrl = new URL(origUrl);
    const hostname = parsedUrl.hostname;

    dns.lookup(hostname, (err, address) => {
      if (err) {
        return res.json({ error: 'invalid url' });
      } else {
        const short_url = urlCount++;
        urlDB[short_url] = origUrl;
        res.json({
          original_url: origUrl,
          short_url: short_url
        });
      }
    });
  } catch (e) {
    return res.json({ error: 'invalid url' });
  }
});

app.get('/api/shorturl/:short_url', function (req, res) {
  const shortUrl = parseInt(req.params.short_url);
  const origUrl = urlDB[shortUrl];

  if (origUrl) {
    res.redirect(origUrl);
  } else {
    res.json({ error: 'No short URL found for given input' });
  }
});



app.listen(port, function () {
  console.log(`Listening on port ${port}`);
});
