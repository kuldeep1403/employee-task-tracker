const db = require("../config/db");

const ActivityModel = {
  async log({ user_id, task_id, action, details = null }) {
    await db.query(
      "INSERT INTO activity_logs (user_id, task_id, action, details) VALUES (?, ?, ?, ?)",
      [user_id, task_id, action, details],
    );
  },

  async getByTaskId(taskId) {
    const [rows] = await db.query(
      `SELECT al.*, u.name as user_name
       FROM activity_logs al
       JOIN users u ON al.user_id = u.id
       WHERE al.task_id = ?
       ORDER BY al.created_at DESC`,
      [taskId],
    );
    return rows;
  },

  async getRecent(limit = 20) {
    const [rows] = await db.query(
      `SELECT al.*, u.name as user_name, t.title as task_title
       FROM activity_logs al
       JOIN users u ON al.user_id = u.id
       LEFT JOIN tasks t ON al.task_id = t.id
       ORDER BY al.created_at DESC
       LIMIT ?`,
      [limit],
    );
    return rows;
  },
};

module.exports = ActivityModel;
