const https = require('https');
const http = require('http');
const url = require('url');

const PORT = process.env.PORT || 3000;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';

function brewwRequest(method, path, apiKey, body, res) {
  const options = {
    hostname: 'breww.com',
    path: '/api/v1' + path,
    method: method,
    headers: {
      'Authorization': 'Bearer ' + apiKey,
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    }
  };

  const req = https.request(options, function(brewwRes) {
    let data = '';
    brewwRes.on('data', function(chunk) { data += chunk; });
    brewwRes.on('end', function() {
      res.writeHead(brewwRes.statusCode, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
        'Access-Control-Allow-Headers': 'Content-Type, X-Breww-Key',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      });
      res.end(data);
    });
  });

  req.on('error', function(e) {
    res.writeHead(502, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': ALLOWED_ORIGIN });
    res.end(JSON.stringify({ error: 'Proxy error: ' + e.message }));
  });

  if (body) req.write(body);
  req.end();
}

const server = http.createServer(function(req, res) {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      'Access-Control-Allow-Headers': 'Content-Type, X-Breww-Key',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    });
    return res.end();
  }

  // Health check
  if (req.url === '/' || req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ status: 'ok', service: 'Real Drinks Breww Proxy' }));
  }

  // Only allow /api/* routes
  if (!req.url.startsWith('/api/')) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Not found' }));
  }

  const apiKey = req.headers['x-breww-key'];
  if (!apiKey) {
    res.writeHead(401, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': ALLOWED_ORIGIN });
    return res.end(JSON.stringify({ error: 'Missing X-Breww-Key header' }));
  }

  // Strip /api prefix and forward to Breww
  const brewwPath = req.url.replace('/api', '');

  if (req.method === 'GET') {
    brewwRequest('GET', brewwPath, apiKey, null, res);
  } else if (req.method === 'POST') {
    let body = '';
    req.on('data', function(chunk) { body += chunk; });
    req.on('end', function() { brewwRequest('POST', brewwPath, apiKey, body, res); });
  } else {
    res.writeHead(405, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': ALLOWED_ORIGIN });
    res.end(JSON.stringify({ error: 'Method not allowed' }));
  }
});

server.listen(PORT, function() {
  console.log('Real Drinks Breww Proxy running on port ' + PORT);
});
