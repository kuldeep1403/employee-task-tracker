const TaskService = require("../services/task.service");

const TaskController = {
  async create(req, res) {
    try {
      const task = await TaskService.createTask(req.body, req.user.id);
      res.status(201).json(task);
    } catch (err) {
      res
        .status(err.status || 500)
        .json({ message: err.message || "Failed to create task" });
    }
  },

  async getAll(req, res) {
    try {
      const { status, due_date, page, limit } = req.query;
      const result = await TaskService.getAllTasks({
        status,
        due_date,
        page,
        limit,
      });
      res.json(result);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  },

  async getById(req, res) {
    try {
      const task = await TaskService.getTaskById(req.params.id);
      res.json(task);
    } catch (err) {
      res
        .status(err.status || 500)
        .json({ message: err.message || "Failed to fetch task" });
    }
  },

  async update(req, res) {
    try {
      const task = await TaskService.updateTask(
        req.params.id,
        req.body,
        req.user,
      );
      res.json(task);
    } catch (err) {
      res
        .status(err.status || 500)
        .json({ message: err.message || "Failed to update task" });
    }
  },

  async getUserTasks(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.query;

      // employees can only see their own tasks
      if (req.user.role === "employee" && req.user.id !== Number(id)) {
        return res.status(403).json({ message: "Access denied" });
      }

      const tasks = await TaskService.getUserTasks(id, { status });
      res.json(tasks);
    } catch (err) {
      res
        .status(err.status || 500)
        .json({ message: err.message || "Failed to fetch user tasks" });
    }
  },
};

module.exports = TaskController;
