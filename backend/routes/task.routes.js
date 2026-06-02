const express = require('express');
const router = express.Router();
const TaskController = require('../controllers/task.controller');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.post('/', authenticate, requireAdmin, TaskController.create);
router.get('/', authenticate, TaskController.getAll);
router.get('/:id', authenticate, TaskController.getById);
router.put('/:id', authenticate, TaskController.update);

module.exports = router;
