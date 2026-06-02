const UserModel = require("../models/user.model");
const ActivityModel = require("../models/activity.model");

const UserController = {
  async getAll(req, res) {
    try {
      const users = await UserModel.getAll();
      res.json(users);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  },

  async getEmployees(req, res) {
    try {
      const employees = await UserModel.getEmployees();
      res.json(employees);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch employees" });
    }
  },

  async getActivityLogs(req, res) {
    try {
      const logs = await ActivityModel.getRecent(50);
      res.json(logs);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch activity logs" });
    }
  },
};

module.exports = UserController;
