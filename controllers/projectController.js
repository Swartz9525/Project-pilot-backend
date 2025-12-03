const { Project } = require('../models/project');
const { User } = require('../models/user');
const { validateDateRange, validatePositiveNumber, sanitizeString } = require('../utils/validators');

async function createProject(req, res) {
    try {
        const { name, description, category, status, priority, startDate, dueDate, clientName, budget, projectManager, teamMembers } = req.body;

        if (!name || !description || !category || !startDate || !dueDate || !projectManager || !clientName || !budget || !priority || !status) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        // 🔒 Validate project name length
        if (name.trim().length < 3 || name.trim().length > 100) {
            return res.status(400).json({ message: 'Project name must be between 3 and 100 characters' });
        }

        // 🔒 Validate budget
        const budgetValidation = validatePositiveNumber(budget, 'Budget');
        if (!budgetValidation.valid) {
            return res.status(400).json({ message: budgetValidation.message });
        }

        // 🔒 Validate date range
        const dateValidation = validateDateRange(startDate, dueDate);
        if (!dateValidation.valid) {
            return res.status(400).json({ message: dateValidation.message });
        }

        // 🧹 Sanitize string inputs
        const sanitizedName = sanitizeString(name);
        const sanitizedDescription = sanitizeString(description);
        const sanitizedClientName = sanitizeString(clientName);

        const project = new Project({
            name: sanitizedName,
            description: sanitizedDescription,
            category,
            status,
            priority,
            startDate,
            dueDate,
            clientName: sanitizedClientName,
            budget,
            projectManager,
            teamMembers
        });

        const savedProject = await project.save();

        res.status(201).json({ success: true, project: savedProject });
    } catch (err) {
        console.error('Error creating project:', err);
        res.status(500).json({ message: 'Server error. Please try again.' });
    }
}

// Get all projects
const getAllProjects = async (req, res) => {
    try {
        const projects = await Project.find().sort({ createdAt: -1 });
        res.status(200).json(projects);
    } catch (err) {
        console.error('Error fetching projects:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

const getUser = async (req, res) => {
    try {
        const { user_Id } = req.params;
        const user = await User.findOne({ user_Id });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.status(200).json({
            success: true,
            message: 'User fetched successfully',
            user: {
                user_Id: user.user_Id,
                username: user.username,
                email: user.email,
                mobile: user.mobile,
                dob: user.dob,
                gender: user.gender,
                role: user.role,
                position: user.position,
                bio: user.bio,
                skills: user.skills,
            }
        });
    } catch (err) {
        console.error('❌ Error fetching user:', err);
        return res.status(500).json({ message: 'Server error. Please try again.' });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find();

        return res.status(200).json({
            success: true,
            message: 'Users fetched successfully',
            users: users.map(u => ({
                user_Id: u.user_Id,
                username: u.username,
                email: u.email,
                role: u.role,
                position: u.position,
                mobile: u.mobile,
                dob: u.dob,
            })),
        });
    } catch (err) {
        console.error('❌ Error fetching all users:', err);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const getProjectById = async (req, res) => {
    const { id } = req.params;

    try {
        const project = await Project.findOne({ projectId: Number(id) });

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // ✅ Update progress percentage in database before returning
        await calculateAndUpdateProgress(Number(id));

        // Fetch the updated project
        const updatedProject = await Project.findOne({ projectId: Number(id) });

        const members = updatedProject.teamMembers
            ? await Promise.all(
                updatedProject.teamMembers.map(async (userId) => {
                    const user = await User.findOne({ user_Id: userId });
                    return user || { user_Id: userId, username: 'Unknown User' };
                })
            )
            : [];

        res.status(200).json({
            ...updatedProject.toObject(),
            fullTeam: members,
        });
    } catch (err) {
        console.error('Error fetching project:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

const addMember = async (req, res) => {
    try {
        const projectId = Number(req.params.id);
        const { user_Id } = req.body;

        if (!user_Id) {
            return res.status(400).json({ success: false, message: "user_Id is required" });
        }

        if (isNaN(projectId)) {
            return res.status(400).json({ success: false, message: "Invalid projectId" });
        }

        const project = await Project.findOne({ projectId });
        if (!project) {
            return res.status(404).json({ success: false, message: "Project not found" });
        }

        if (!project.teamMembers.includes(user_Id)) {
            project.teamMembers.push(user_Id);
            await project.save();
        }

        res.json({ success: true, message: "Member added successfully", project });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const removeMember = async (req, res) => {
    try {
        const projectId = Number(req.params.id);
        const { user_Id } = req.body;

        if (!user_Id) {
            return res.status(400).json({ success: false, message: "user_Id is required" });
        }

        if (isNaN(projectId)) {
            return res.status(400).json({ success: false, message: "Invalid projectId" });
        }

        const project = await Project.findOne({ projectId });
        if (!project) {
            return res.status(404).json({ success: false, message: "Project not found" });
        }

        if (project.projectManager === user_Id) {
            return res.status(403).json({ success: false, message: "Cannot remove the project manager" });
        }

        project.teamMembers = project.teamMembers.filter(id => id !== user_Id);
        await project.save();

        res.json({ success: true, message: "Member removed successfully", project });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const getProjectsByUserId = async (req, res) => {
    try {
        const userId = Number(req.params.userId);
        const projects = await Project.find({ teamMembers: userId });
        return res.status(200).json(projects);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server Error', error: err.message });
    }
};

async function updateProject(req, res) {
    try {
        const { id } = req.params;
        const { status, priority } = req.body;

        if (!id) {
            return res.status(400).json({ message: 'Project ID is required' });
        }

        const project = await Project.findOne({ projectId: parseInt(id) });
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const updateData = {};

        if (status) {
            const validStatuses = ['Planning', 'In Progress', 'On Hold', 'Testing', 'Completed', 'Cancelled'];
            if (!validStatuses.includes(status)) {
                return res.status(400).json({ message: 'Invalid status value' });
            }
            updateData.status = status;
        }

        if (priority) {
            const validPriorities = ['Low', 'Medium', 'High'];
            if (!validPriorities.includes(priority)) {
                return res.status(400).json({ message: 'Invalid priority value' });
            }
            updateData.priority = priority;
        }

        const updatedProject = await Project.findOneAndUpdate(
            { projectId: parseInt(id) },
            { $set: updateData },
            { new: true }
        );

        return res.status(200).json({
            success: true,
            message: 'Project updated successfully',
            project: updatedProject
        });
    } catch (err) {
        console.error('Error updating project:', err);
        return res.status(500).json({ message: 'Server Error', error: err.message });
    }
}

// Helper function to calculate and update project progress in database
async function calculateAndUpdateProgress(projectId) {
    try {
        const { ProjectTasks } = require('../models/task');

        const projectTasks = await ProjectTasks.findOne({ projectId: parseInt(projectId) });

        if (!projectTasks || !projectTasks.tasks || projectTasks.tasks.length === 0) {
            await Project.findOneAndUpdate(
                { projectId: parseInt(projectId) },
                { $set: { progressPercentage: 0 } }
            );
            return 0;
        }

        const totalTasks = projectTasks.tasks.length;
        const completedTasks = projectTasks.tasks.filter(t => t.completed).length;
        const percentage = Math.round((completedTasks / totalTasks) * 100);

        await Project.findOneAndUpdate(
            { projectId: parseInt(projectId) },
            { $set: { progressPercentage: percentage } }
        );

        console.log(`✅ Updated project ${projectId} progress: ${completedTasks}/${totalTasks} = ${percentage}%`);
        return percentage;
    } catch (err) {
        console.error('Error calculating progress:', err);
        return 0;
    }
}

module.exports = {
    createProject,
    getAllProjects,
    getUser,
    getProjectById,
    getAllUsers,
    addMember,
    removeMember,
    getProjectsByUserId,
    updateProject,
    calculateAndUpdateProgress
};