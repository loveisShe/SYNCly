const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
    {
        question: {
            type: String,
            required: true
        },

        options: {
            type: [String],
            required: true
        },

        correctAnswer: {
            type: Number,
            required: true
        },

        explanation: {
            type: String,
            default: ""
        }
    },
    { _id: false }
);


// Participant Answers Schema
const answerSchema = new mongoose.Schema(
    {
        questionIndex: {
            type: Number,
            required: true
        },

        selectedAnswer: {
            type: Number,
            default: null
        },

        isCorrect: {
            type: Boolean,
            default: false
        }
    },
    { _id: false }
);


// Participants Schema
const participantSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        score: {
            type: Number,
            default: 0
        },

        answers: [answerSchema],

        joinedAt: {
            type: Date,
            default: Date.now
        },

        finishedAt: {
            type: Date,
            default: null
        }
    },
    { _id: false }
);


// Main Quiz Schema
const quizSchema = new mongoose.Schema(
    {
        room: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Room",
            required: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        subject: {
            type: String,
            required: true,
            trim: true
        },

        topic: {
            type: String,
            required: true,
            trim: true
        },

        difficulty: {
            type: String,
            enum: ["easy", "medium", "hard"],
            default: "medium"
        },

        totalQuestions: {
            type: Number,
            required: true
        },

        questions: [questionSchema],

        participants: [participantSchema],

        status: {
            type: String,
            enum: ["waiting", "active", "completed"],
            default: "waiting"
        },

        currentQuestionIndex: {
            type: Number,
            default: 0
        },

        startedAt: {
            type: Date,
            default: null
        },

        completedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);


module.exports = mongoose.model("Quiz", quizSchema);