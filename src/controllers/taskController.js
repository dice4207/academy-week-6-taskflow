import { randomUUID } from 'node:crypto';

const tasks = [];
export function listTasks(req, res) {
  res.json(tasks);
}
export function createTask(req, res) {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  if (!title || title.length > 120) return res.status(400).json({ error: 'Title must contain 1–120 characters.' });
  const task = { id: randomUUID(), title, status: 'todo' };
  tasks.push(task);
  res.status(201).json(task);
}
export function updateTask(req, res) {
  const body = req.body ?? {};
  const hasTitle = Object.hasOwn(body, 'title');
  const hasStatus = Object.hasOwn(body, 'status');
  if (!hasTitle && !hasStatus) {
    return res.status(400).json({ error: 'Provide a title or status.' });
  }

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (hasTitle && (!title || title.length > 120)) {
    return res.status(400).json({ error: 'Title must contain 1 to 120 characters.' });
  }
  if (hasStatus && !['todo', 'done'].includes(body.status)) {
    return res.status(400).json({ error: 'Use status todo or done.' });
  }

  const task = tasks.find(item => item.id === req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found.' });
  if (hasTitle) task.title = title;
  if (hasStatus) task.status = body.status;
  res.json(task);
}

export function deleteTask(req, res) {
  const index = tasks.findIndex(task => task.id === req.params.id);
  if (index < 0) return res.status(404).json({ error: 'Task not found.' });
  tasks.splice(index, 1);
  res.sendStatus(204);
}
