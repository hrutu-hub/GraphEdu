import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    testType: {
        type: String, // 'mcq', 'descriptive', 'coding'
        required: true
    },
    topicId: {
        type: String,
        required: true
    },
    score: {
        type: Number,
        required: true
    },
    totalQuestions: {
        type: Number,
        required: true
    },
    results: [
        {
            questionId: String,
            questionText: String,
            userAnswer: String,
            correctAnswer: String,
            status: String // 'Correct', 'Wrong', 'Graded' (for descriptive)
        }
    ],
    weakTopics: [String],
    submittedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

const Submission = mongoose.models.Submission || mongoose.model('Submission', submissionSchema);

export default Submission;
