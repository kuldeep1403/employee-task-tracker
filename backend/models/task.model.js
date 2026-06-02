const db = require('../config/db');

// uses JOIN to get assignee info alongside task data
const TASK_SELECT = `
  SELECT
    t.id,
    t.title,
    t.description,
    t.status,
    t.due_date,
    t.created_at,
    t.assigned_to,
    u.name AS assignee_name,
    u.email AS assignee_email
  FROM tasks t
  LEFT JOIN users u ON t.assigned_to = u.id
`;

const TaskModel = {
  async getAll({ status, due_date, page = 1, limit = 20 } = {}) {
    const conditions = [];
    const params = [];

    if (status) {
      conditions.push('t.status = ?');
      params.push(status);
    }
    if (due_date) {
      conditions.push('DATE(t.due_date) = ?');
      params.push(due_date);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (page - 1) * limit;

    const [rows] = await db.query(
      `${TASK_SELECT} ${where} ORDER BY t.due_date ASC LIMIT ? OFFSET ?`,
      [...params, Number(limit), offset]
    );

    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total FROM tasks t ${where}`,
      params
    );

    return { tasks: rows, total, page: Number(page), limit: Number(limit) };
  },

  async getById(id) {
    const [rows] = await db.query(`${TASK_SELECT} WHERE t.id = ?`, [id]);
    return rows[0] || null;
  },

  async getByUserId(userId, { status } = {}) {
    const conditions = ['t.assigned_to = ?'];
    const params = [userId];

    if (status) {
      conditions.push('t.status = ?');
      params.push(status);
    }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const [rows] = await db.query(`${TASK_SELECT} ${where} ORDER BY t.due_date ASC`, params);
    return rows;
  },

  async create({ title, description, assigned_to, due_date }) {
    const [result] = await db.query(
      'INSERT INTO tasks (title, description, assigned_to, due_date, status) VALUES (?, ?, ?, ?, "pending")',
      [title, description, assigned_to, due_date]
    );
    return result.insertId;
  },

  async update(id, fields) {
    const allowed = ['title', 'description', 'status', 'assigned_to', 'due_date'];
    const updates = [];
    const values = [];

    for (const key of allowed) {
      if (fields[key] !== undefined) {
        updates.push(`${key} = ?`);
        values.push(fields[key]);
      }
    }

    if (!updates.length) return false;

    values.push(id);
    await db.query(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`, values);
    return true;
  },

  async delete(id) {
    await db.query('DELETE FROM tasks WHERE id = ?', [id]);
  },
};

module.exports = TaskModel;
