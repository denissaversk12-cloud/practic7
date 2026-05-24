const http = require('http');
const crypto = require('crypto');

const PORT = 3000;

// Функція для симуляції важкої роботи
function runHeavyTask() {
  return new Promise((resolve) => {
    // pbkdf2 - це асинхронна функція, яка використовує фоновий Threadpool
    crypto.pbkdf2('password', 'salt', 100000, 64, 'sha512', () => {
      resolve();
    });
  });
}

const server = http.createServer(async (req, res) => {
  // Обробка GET /threadpool-limit
  if (req.method === 'GET' && req.url === '/threadpool-limit') {
    const startTime = Date.now();
    const tasksCount = 8;

    // Створюємо масив з 8 важких завдань
    const tasks = [];
    for (let i = 0; i < tasksCount; i++) {
      tasks.push(runHeavyTask());
    }

    // Запускаємо всі завдання паралельно
    await Promise.all(tasks);

    const durationMs = Date.now() - startTime;

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      tasks: tasksCount,
      durationMs: durationMs
    }));
  } else {
    // Всі інші маршрути (Req: should not return 200)
    res.writeHead(404);
    res.end();
  }
});

server.listen(PORT);