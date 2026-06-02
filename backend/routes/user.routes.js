const express = require('express');
const router = express.Router();
const UserController = require('../controllers/user.controller');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.get('/', authenticate, requireAdmin, UserController.getAll);
router.get('/employees', authenticate, requireAdmin, UserController.getEmployees);
router.get('/activity', authenticate, requireAdmin, UserController.getActivityLogs);

// this one is also used by task controller but defined here for consistency
router.get('/:id/tasks', authenticate, require('../controllers/task.controller').getUserTasks);

module.exports = router;
