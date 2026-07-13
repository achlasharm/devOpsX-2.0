const Task = require('../models/Task');
const User = require('../models/User');

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
exports.getTasks = async (req, res, next) => {
  try {
    let query = {};

    // RBAC: Standard user can only view tasks they created or are assigned to
    if (req.user.role === 'user') {
      query = {
        $or: [
          { createdBy: req.user.id },
          { assignedTo: req.user.id }
        ]
      };
    }

    // Apply filters from query params
    if (req.query.status) {
      query.status = req.query.status;
    }
    if (req.query.priority) {
      query.priority = req.query.priority;
    }
    if (req.query.assignedTo) {
      query.assignedTo = req.query.assignedTo;
    }

    const tasks = await Task.find(query)
      .populate('createdBy', 'username email')
      .populate('assignedTo', 'username email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('createdBy', 'username email')
      .populate('assignedTo', 'username email');

    if (!task) {
      return res.status(404).json({
        success: false,
        error: `Task not found with id of ${req.params.id}`,
      });
    }

    // RBAC: Standard user can only view their own tasks or tasks assigned to them
    if (
      req.user.role === 'user' &&
      task.createdBy._id.toString() !== req.user.id &&
      (!task.assignedTo || task.assignedTo._id.toString() !== req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this task',
      });
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
exports.createTask = async (req, res, next) => {
  try {
    // Add createdBy to req.body
    req.body.createdBy = req.user.id;

    // Check if assigned user exists (if provided)
    if (req.body.assignedTo) {
      const assigneeExists = await User.findById(req.body.assignedTo);
      if (!assigneeExists) {
        return res.status(404).json({
          success: false,
          error: `Assignee not found with id of ${req.body.assignedTo}`,
        });
      }
    }

    const task = await Task.create(req.body);

    const populatedTask = await Task.findById(task._id)
      .populate('createdBy', 'username email')
      .populate('assignedTo', 'username email');

    res.status(201).json({
      success: true,
      data: populatedTask,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        error: `Task not found with id of ${req.params.id}`,
      });
    }

    // RBAC: User can only update task if they are admin/manager, OR they are the creator/assignee
    if (
      req.user.role === 'user' &&
      task.createdBy.toString() !== req.user.id &&
      (!task.assignedTo || task.assignedTo.toString() !== req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this task',
      });
    }

    // Validate assignee if being changed
    if (req.body.assignedTo) {
      const assigneeExists = await User.findById(req.body.assignedTo);
      if (!assigneeExists) {
        return res.status(404).json({
          success: false,
          error: `Assignee not found with id of ${req.body.assignedTo}`,
        });
      }
    }

    task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('createdBy', 'username email')
      .populate('assignedTo', 'username email');

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private (Manager and Admin can delete any; User can only delete their own)
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        error: `Task not found with id of ${req.params.id}`,
      });
    }

    // RBAC check
    if (
      req.user.role === 'user' &&
      task.createdBy.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this task. Only the creator, manager, or admin can delete.',
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
