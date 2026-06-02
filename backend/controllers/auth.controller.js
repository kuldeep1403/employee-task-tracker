const AuthService = require("../services/auth.service");

const AuthController = {
  async register(req, res) {
    try {
      const { name, email, password, role } = req.body;

      if (!name || !email || !password) {
        return res
          .status(400)
          .json({ message: "name, email and password are required" });
      }

      if (password.length < 6) {
        return res
          .status(400)
          .json({ message: "Password must be at least 6 characters" });
      }

      const validRoles = ["admin", "employee"];
      if (role && !validRoles.includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }

      const user = await AuthService.register({ name, email, password, role });
      res.status(201).json({ message: "User registered successfully", user });
    } catch (err) {
      res
        .status(err.status || 500)
        .json({ message: err.message || "Registration failed" });
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res
          .status(400)
          .json({ message: "Email and password are required" });
      }

      const result = await AuthService.login({ email, password });
      res.json(result);
    } catch (err) {
      res
        .status(err.status || 500)
        .json({ message: err.message || "Login failed" });
    }
  },
};

module.exports = AuthController;
