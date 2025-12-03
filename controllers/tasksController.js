const { ProjectTasks } = require("../models/task");
const { validatePriority, sanitizeString } = require('../utils/validators');
const { calculateAndUpdateProgress } = require('./projectController');

// =======================================
// CREATE TASK
// =======================================
const createTask = async (req, res) => {
    try {
        const { projectId, title, description, priority, dueDate, assignedTo } = req.body;
        const projId = Number(projectId);

        // 🔒 Validate title
        if (!title || title.trim().length < 3) {
            return res.status(400).json({ success: false, message: 'Task title must be at least 3 characters' });
        }

        if (title.trim().length > 100) {
            return res.status(400).json({ success: false, message: 'Task title must not exceed 100 characters' });
        }

        // 🔒 Validate priority
        if (!validatePriority(priority)) {
            return res.status(400).json({ success: false, message: 'Priority must be Low, Medium, or High' });
        }

        // 🧹 Sanitize inputs
        const sanitizedTitle = sanitizeString(title);
        const sanitizedDescription = description ? sanitizeString(description) : '';

        let project = await ProjectTasks.findOne({ projectId: projId });

        if (!project) {
            project = new ProjectTasks({ projectId: projId, tasks: [] });
        }

        project.tasks.push({
            title: sanitizedTitle,
            description: sanitizedDescription,
            priority,
            dueDate,
            assignedTo
        });

        await project.save();

        // ✅ Update project progress percentage in database
        await calculateAndUpdateProgress(projId);

        res.status(201).json({ success: true, message: "Task created", project });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// =======================================
// GET ALL TASKS OF A PROJECT
// =======================================
const getProjectTasks = async (req, res) => {
    try {
        const projId = Number(req.params.projectId);
        const project = await ProjectTasks.findOne({ projectId: projId });

        if (!project) {
            return res.json({ success: true, tasks: [] }); // return empty tasks
        }

        res.json({ success: true, tasks: project.tasks });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};


// =======================================
// UPDATE A TASK
// =======================================
const updateTask = async (req, res) => {
    try {
        const projId = Number(req.params.projectId);
        const tId = Number(req.params.taskId);

        const project = await ProjectTasks.findOne({ projectId: projId });
        if (!project) return res.status(404).json({ message: "Project not found" });

        const task = project.tasks.find(t => t.taskId === tId);
        if (!task) return res.status(404).json({ message: "Task not found" });

        Object.assign(task, req.body);

        await project.save();

        // ✅ Update project progress percentage in database
        await calculateAndUpdateProgress(projId);

        res.json({ success: true, message: "Task updated", task });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// =======================================
// MARK TASK COMPLETED
// =======================================
const markCompleted = async (req, res) => {
    try {
        const projId = Number(req.params.projectId);
        const tId = Number(req.params.taskId);

        const project = await ProjectTasks.findOne({ projectId: projId });
        if (!project) return res.status(404).json({ message: "Project not found" });

        const task = project.tasks.find(t => t.taskId === tId);
        if (!task) return res.status(404).json({ message: "Task not found" });

        task.completed = true;
        task.completeDate = new Date();

        await project.save();

        // ✅ Update project progress percentage in database
        await calculateAndUpdateProgress(projId);

        res.json({ success: true, message: "Task marked completed", task });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// =======================================
// DELETE TASK
// =======================================
const deleteTask = async (req, res) => {
    try {
        const projId = Number(req.params.projectId);
        const tId = Number(req.params.taskId);

        const project = await ProjectTasks.findOne({ projectId: projId });
        if (!project) return res.status(404).json({ message: "Project not found" });

        project.tasks = project.tasks.filter(t => t.taskId !== tId);

        await project.save();

        // ✅ Update project progress percentage in database
        await calculateAndUpdateProgress(projId);

        res.json({ success: true, message: "Task deleted", tasks: project.tasks });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// get tasks by user id (for notification purposes)
const getTasksByUser = async (req, res) => {
    try {
        const user_Id = Number(req.params.user_Id);

        // Fetch projects that have tasks assigned to user
        const projects = await ProjectTasks.find({
            "tasks.assignedTo": user_Id
        });

        // Filter tasks inside each project for this user
        const filteredProjects = projects.map(project => ({
            projectId: project.projectId,
            tasks: project.tasks
                .filter(task => task.assignedTo.includes(user_Id))
                .map(task => ({
                    taskId: task.taskId,
                    title: task.title,
                    description: task.description,
                    priority: task.priority,
                    createdDate: task.createdDate,
                    dueDate: task.dueDate,
                    completeDate: task.completeDate,
                    assignedTo: task.assignedTo,
                    completed: task.completed
                }))
        }));

        return res.status(200).json(filteredProjects);

    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};


const toggleTask = async (req, res) => {
    try {
        const { projectId, taskId } = req.params;
        const { completed } = req.body;
        const projId = Number(projectId);

        const project = await ProjectTasks.findOne({ projectId: projId });
        if (!project) return res.status(404).json({ message: "Project not found" });

        const task = project.tasks.find(t => t.taskId == taskId);
        if (!task) return res.status(404).json({ message: "Task not found" });

        task.completed = completed;
        task.completeDate = completed ? new Date() : undefined;

        await project.save();

        // ✅ Update project progress percentage in database
        await calculateAndUpdateProgress(projId);

        return res.status(200).json(task);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};

module.exports = {
    createTask,
    getProjectTasks,
    updateTask,
    markCompleted,
    deleteTask,
    getTasksByUser,
    toggleTask
};
