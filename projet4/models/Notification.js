const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    message: {
        type: String,
        required: true,
        maxlength: 500
    },
    type: {
        type: String,
        enum: ['info', 'warning', 'error', 'success', 'system'],
        default: 'info'
    },
    data: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    channel: {
        type: String,
        index: true
    },
    read: {
        type: Boolean,
        default: false
    },
    readAt:{
        type: Date
    },
    status: {
        type: String,
        enum: ['pending', 'sent', 'failed'],
        default: 'pending'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    }
}, {
    timestamps: true
});

notificationSchema.index({recipient: 1, createdAt: -1});
notificationSchema.index({channel: 1, createdAt: -1});
notificationSchema.index({read: 1, recipient: 1});

module.exports = mongoose.model('Notification', notificationSchema);