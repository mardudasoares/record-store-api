import 'dotenv/config';
import http from 'http';
import { router } from './routes/index.js';

const server = http.createServer((request, response) => {
    const start = Date.now();

    response.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`${request.method} ${request.url} ${response.statusCode} ${duration}ms`);
    });

    router(request, response);
});
const port = process.env.PORT || 3000;

server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});