import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import tasks from './routes/taskRoutes.js';
import { handleError } from './middleware/handleError.js';

const app = express();
app.use(express.json({ limit: '16kb' }));
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/tasks', tasks);
app.use(handleError);

export default app;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 5000);
  app.listen(port, '0.0.0.0', () => console.log('TaskFlow API on port ' + port));
}
