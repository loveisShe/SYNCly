const mongoose = require("mongose");
const questionSchema = new mongoose.Schema(
    questions: {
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
    {
        _id : false
    }
);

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
    {
        _id: false
    }
);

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
        answer: [answerSchema],
        joinedAt: {
            type: Date,
            default: Date.now
        },
        finshedAt: {
            type: Date,
            default: null
        }
    },
    {
        _id: false
    }
);