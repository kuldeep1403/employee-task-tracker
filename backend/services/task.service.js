const TaskModel = require("../models/task.model");
const UserModel = require("../models/user.model");
const ActivityModel = require("../models/activity.model");

const VALID_STATUSES = ["pending", "in_progress", "completed"];

// status transitions employees are allowed to make
const ALLOWED_TRANSITIONS = {
  pending: ["in_progress"],
  in_progress: ["completed"],
  completed: [],
};

const TaskService = {
  async createTask({ title, description, assigned_to, due_date }, actorId) {
    if (!title?.trim()) throw { status: 400, message: "Title is required" };
    if (!assigned_to) throw { status: 400, message: "assigned_to is required" };
    if (!due_date) throw { status: 400, message: "due_date is required" };

    const assignee = await UserModel.findById(assigned_to);
    if (!assignee) throw { status: 404, message: "Assigned user not found" };

    const taskId = await TaskModel.create({
      title: title.trim(),
      description,
      assigned_to,
      due_date,
    });

    await ActivityModel.log({
      user_id: actorId,
      task_id: taskId,
      action: "created",
      details: `Assigned to ${assignee.name}`,
    });

    return TaskModel.getById(taskId);
  },

  async getAllTasks(filters) {
    return TaskModel.getAll(filters);
  },

  async getTaskById(id) {
    const task = await TaskModel.getById(id);
    if (!task) throw { status: 404, message: "Task not found" };

    const logs = await ActivityModel.getByTaskId(id);
    return { ...task, activity: logs };
  },

  async updateTask(id, fields, actor) {
    const task = await TaskModel.getById(id);
    if (!task) throw { status: 404, message: "Task not found" };

    // employees can only update status and only their own tasks
    if (actor.role === "employee") {
      if (task.assigned_to !== actor.id) {
        throw { status: 403, message: "You can only update your own tasks" };
      }

      const allowed = ALLOWED_TRANSITIONS[task.status] || [];
      if (fields.status && !allowed.includes(fields.status)) {
        throw {
          status: 400,
          message: `Cannot transition from "${task.status}" to "${fields.status}"`,
        };
      }

      // employees can only change status
      const { status } = fields;
      fields = { status };
    } else {
      // admin validations
      if (fields.status && !VALID_STATUSES.includes(fields.status)) {
        throw { status: 400, message: "Invalid status" };
      }
      if (fields.assigned_to) {
        const assignee = await UserModel.findById(fields.assigned_to);
        if (!assignee)
          throw { status: 404, message: "Assigned user not found" };
      }
    }

    await TaskModel.update(id, fields);

    await ActivityModel.log({
      user_id: actor.id,
      task_id: id,
      action: "updated",
      details: JSON.stringify(fields),
    });

    return TaskModel.getById(id);
  },

  async getUserTasks(userId, filters) {
    const user = await UserModel.findById(userId);
    if (!user) throw { status: 404, message: "User not found" };
    return TaskModel.getByUserId(userId, filters);
  },
};

module.exports = TaskService;
