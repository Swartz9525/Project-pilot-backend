const mongoose = require("mongoose");
const AutoIncrementFactory = require("mongoose-sequence");

const AutoIncrement = AutoIncrementFactory(mongoose);

// ==========================
// Task Schema
// ==========================
const taskSchema = new mongoose.Schema({
    taskId: {
        type: Number,
        unique: true,
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true
    },

    priority: {
        type: String,
        enum: ["low", "medium", "high"],
        default: "low"
    },

    createdDate: {
        type: Date,
        default: Date.now
    },

    dueDate: {
        type: Date,
        required: true
    },

    completeDate: {
        type: Date
    },

    assignedTo: [
        {
            type: Number, // user_Id of team members
            required: true
        }
    ],

    completed: {
        type: Boolean,
        default: false
    }
});

// Auto Increment for taskId only
taskSchema.plugin(AutoIncrement, {
    id: "task_seq",
    inc_field: "taskId",
    start_seq: 1
});


// ==========================
// Project Task Schema
// ==========================
const projectTaskSchema = new mongoose.Schema({
    projectId: {
        type: Number,
        required: true // taken from frontend
    },

    tasks: [taskSchema]
});

const ProjectTasks = mongoose.model("ProjectTasks", projectTaskSchema);

module.exports = { ProjectTasks };