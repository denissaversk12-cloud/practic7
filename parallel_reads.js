const http = require('http');
const fs = require('fs/promises');
const path = require('path');

const PORT = 3000;

const server = http.createServer(async (req, res) => {
  // Обробка GET /parallel
  if (req.method === 'GET' && req.url === '/parallel') {
    const startTime = Date.now();

    try {
      // Створюємо масив промісів (читання запускається одночасно)
      const filesToRead = [
        fs.readFile(path.join(__dirname, 'a.txt'), 'utf8'),
        fs.readFile(path.join(__dirname, 'b.txt'), 'utf8'),
        fs.readFile(path.join(__dirname, 'c.txt'), 'utf8')
      ];

      // Чекаємо на завершення всіх операцій одночасно
      const [a, b, c] = await Promise.all(filesToRead);

      const elapsedMs = Date.now() - startTime;

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        combined: a + b + c,
        elapsedMs: elapsedMs
      }));

    } catch (err) {
      res.writeHead(500);
      res.end(JSON.stringify({ error: 'Parallel read failed' }));
    }
  } else {
    // Для невідомих маршрутів або методів (не повертаємо 200)
    res.writeHead(404);
    res.end();
  }
});

server.listen(PORT);