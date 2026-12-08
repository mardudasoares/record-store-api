import 'dotenv/config';
import http from 'http';
import { route } from './routes.js';

const server = http.createServer(route);
const port = process.env.PORT || 3000;

server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});