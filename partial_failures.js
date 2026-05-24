const http = require('http');
const fs = require('fs/promises');
const path = require('path');

const PORT = 3000;

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/error-handling') {
    let body = '';

    req.on('data', chunk => { body += chunk.toString(); });

    req.on('end', async () => {
      try {
        const fileNames = JSON.parse(body);

        // Перевірка: чи це масив (Requirement: return 400 if not an array)
        if (!Array.isArray(fileNames)) {
          res.writeHead(400);
          return res.end();
        }

        // Створюємо масив промісів для читання
        const readPromises = fileNames.map(name => 
          fs.readFile(path.join(__dirname, name), 'utf8')
            .catch(err => {
              // Прокидаємо назву файлу далі, щоб ідентифікувати помилку
              throw name; 
            })
        );

        // Чекаємо, поки всі проміси "осядуть"
        const results = await Promise.allSettled(readPromises);

        const successes = [];
        const failures = [];

        results.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            successes.push(result.value);
          } else {
            // Якщо проміс rejected, у reason буде назва файлу (через throw вище)
            failures.push(result.reason);
          }
        });

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          successes,
          failures,
          total: fileNames.length
        }));

      } catch (e) {
        // Якщо JSON малформед (Requirement: return 400)
        res.writeHead(400);
        res.end();
      }
    });
  } else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(PORT);