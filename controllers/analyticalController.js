const { Project } = require('../models/project');
const { ProjectTasks } = require('../models/task');

const report = async (req, res) => {
    const userId = Number(req.params.userId);
    if (!Number.isFinite(userId)) {
        return res.status(400).json({ success: false, message: 'Invalid userId' });
    }

    try {
        // Get all projects where user is a team member
        const projects = await Project.find({ teamMembers: userId }).lean();

        // Get all tasks assigned to user
        const tasksByUser = await ProjectTasks.find({ "tasks.assignedTo": userId }).lean();

        // Combine per project and compute summary
        const projectAnalytics = projects.map(project => {
            const projId = project.projectId;

            // Tasks for this project assigned to user
            const tasksForProject = tasksByUser
                .filter(p => p.projectId === projId)
                .flatMap(p =>
                    p.tasks.filter(task => task.assignedTo.includes(userId))
                );

            const total = tasksForProject.length;
            const completed = tasksForProject.filter(t => t.completed).length;
            const pending = total - completed;

            return {
                projectId: projId,
                name: project.name,
                summary: { total, completed, pending }
            };
        });

        return res.json({ success: true, projects: projectAnalytics });

    } catch (err) {
        console.error('[analytics] fatal error', err);
        return res.status(500).json({ success: false, message: 'Server error', error: err.message });
    }
};

module.exports = { report };
