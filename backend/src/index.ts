/**
 * Server entry point
 * - Loads environment variables
 * - Creates an HTTP server from the Express app
 * - Listens on PORT (defaults to 4000)
 */
import 'dotenv/config';
import http from 'http';
import app from './app';

/** Port for the API server; defaults to 4000 when not provided. */
const PORT = Number(process.env.PORT) || 4000;

const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
