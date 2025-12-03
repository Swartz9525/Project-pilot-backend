const express = require('express');
const { register } = require('../controllers/registerController');
const { login } = require('../controllers/loginController');
const { updateProfile, changePassword } = require('../controllers/profileController');
const { createProject, getAllProjects, getUser, getProjectById, getAllUsers, addMember, removeMember, getProjectsByUserId, updateProject } = require('../controllers/projectController');
const { createTask, getProjectTasks, updateTask, markCompleted, deleteTask, getTasksByUser, toggleTask } = require('../controllers/tasksController');
const { report } = require('../controllers/analyticalController');
const { getEventsByUser, createEvent, deleteEvent, updateEvent } = require('../controllers/calendarController');
const { middleware } = require('../middleware/middleware'); // ✅ import your middleware

const router = express.Router();

// Public Routes
router.post('/register', register);
router.post('/login', login);

// Protected Routes (add `middleware`)
router.put('/profiles/:user_Id', middleware, updateProfile);
router.put('/change-password', middleware, changePassword);

// Project routes
router.post('/projects', middleware, createProject);
router.get('/projects', middleware, getAllProjects);
router.get('/projects/user/:userId', middleware, getProjectsByUserId);
router.get('/projects/:id', middleware, getProjectById);
router.put('/projects/:id', middleware, updateProject); // ✅ Added route for updating project
router.get('/users/:user_Id', middleware, getUser);
router.get('/users', middleware, getAllUsers);
router.put('/projects/:id/add-member', middleware, addMember);
router.put('/projects/:id/remove-member', middleware, removeMember);

// Task routes
router.post("/tasks", middleware, createTask);
router.get("/tasks/:projectId", middleware, getProjectTasks);
router.put("/tasks/:projectId/:taskId", middleware, updateTask);
router.put("/tasks/complete/:projectId/:taskId", middleware, markCompleted);
router.delete("/tasks/:projectId/:taskId", middleware, deleteTask);
router.get("/tasks/user/:user_Id", middleware, getTasksByUser);
router.put("/tasks/toggle/:projectId/:taskId", middleware, toggleTask);

// Analytics route
router.get('/analytics/:userId', middleware, report);

// Calendar routes
router.get('/calendar/user/:userId', middleware, getEventsByUser);
router.post('/calendar', middleware, createEvent);
router.delete('/calendar/:id', middleware, deleteEvent);
router.put('/calendar/:id', middleware, updateEvent);
router.get('/calendar/users', middleware, getAllUsers);

module.exports = router;
