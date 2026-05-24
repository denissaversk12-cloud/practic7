const http = require('http');
const fs = require('fs/promises');
const path = require('path');

const PORT = 3000;

const server = http.createServer(async (req, res) => {
  // Перевіряємо маршрут та метод
  if (req.method === 'GET' && req.url === '/sequential') {
    const startTime = Date.now(); // Початок відліку часу

    try {
      // Читаємо файли ПОСЛІДОВНО через await
      const a = await fs.readFile(path.join(__dirname, 'a.txt'), 'utf8');
      const b = await fs.readFile(path.join(__dirname, 'b.txt'), 'utf8');
      const c = await fs.readFile(path.join(__dirname, 'c.txt'), 'utf8');

      const endTime = Date.now(); // Кінець відліку
      const elapsedMs = endTime - startTime;

      // Формуємо об'єкт відповіді
      const responseData = {
        combined: a + b + c,
        elapsedMs: elapsedMs
      };

      // Відправляємо відповідь
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(responseData));

    } catch (err) {
      // Якщо якогось файлу немає або виникла помилка
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'File read error' }));
    }
  } else {
    // Unknown routes (Req: should not return 200)
    res.writeHead(404);
    res.end();
  }
});

server.listen(PORT, () => {
  console.log(`Сервер запущено на http://localhost:${PORT}`);
});