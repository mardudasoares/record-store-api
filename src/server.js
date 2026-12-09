import 'dotenv/config';
import http from 'http';
import { router } from './routes/index.js';

const server = http.createServer(router);
const port = process.env.PORT || 3000;

server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});