const mongoose = require('mongoose');

// ⬅️ Auto-increment plugin (optional but recommended)
const AutoIncrement = require('mongoose-sequence')(mongoose);

const projectSchema = new mongoose.Schema(
    {
        // 1. AUTO-INCREMENT PROJECT ID
        projectId: {
            type: Number,
            unique: true
        },

        // 2. BASIC INFO
        name: {
            type: String,
            required: [true, 'Project name is required'],
            trim: true,
            unique: true,
            minlength: 3
        },

        description: {
            type: String,
            required: [true, 'Description is required'],
            trim: true
        },

        category: {
            type: String,
            enum: [
                'Web Development',
                'Mobile App',
                'Data Science',
                'Infrastructure',
                'Other'
            ],
            required: true
        },

        // 3. STATUS & PROGRESS
        status: {
            type: String,
            enum: [
                'Planning',
                'In Progress',
                'Testing',
                'On Hold',
                'Completed',
                'Cancelled'
            ],
            default: 'Planning'
        },

        priority: {
            type: String,
            enum: ['Low', 'Medium', 'High', 'Critical'],
            default: 'Medium'
        },

        progressPercentage: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },

        // 4. TIMELINE
        startDate: {
            type: Date,
            required: true
        },

        dueDate: {
            type: Date,
            required: true
        },

        completedAt: {
            type: Date
        },

        // 5. RELATIONS
        projectManager: {
            type: Number,
            required: true
        },

        teamMembers: [
            {
                type: Number,
            }
        ],

        // 6. MISC
        clientName: {
            type: String,
            trim: true
        },

        budget: {
            type: Number,
            min: 0
        },

        attachments: [
            {
                fileName: String,
                fileUrl: String
            }
        ]
    },
    { timestamps: true }
);

/* ---------------------------------------
   AUTO-SET "completedAt" WHEN PROJECT DONE
------------------------------------------ */
projectSchema.pre('save', function (next) {
    if (this.status === 'Completed' && !this.completedAt) {
        this.completedAt = new Date();
    }
    next();
});

projectSchema.pre('save', function (next) {
    if (this.dueDate < this.startDate) {
        return next(new Error('Due date cannot be earlier than start date'));
    }
    next();
});

/* ---------------------------------------
   AUTO-INCREMENT projectId
------------------------------------------ */
projectSchema.plugin(AutoIncrement, {
    inc_field: 'projectId',
    start_seq: 1001
});

const Project = mongoose.model('Project', projectSchema);

module.exports = { Project };
