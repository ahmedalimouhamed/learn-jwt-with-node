const jwt = require('jsonwebtoken');
const Notification = require('../models/Notification');

class NotificationService{
    constructor(io){
        this.io = io;
    }

    async sendToUser(userId, notificationData){
        try{
            const notification = new Notification({
                ...notificationData,
                recipient: userId,
                status: 'sent'
            });

            await notification.save();

            this.io.to(`user_${userId}`).emit('notification', {
                ...notification.toObject(),
                realtime: true
            });
            return notification;
        }catch(error){
            console.log(error);
            throw error;
        }
    }


    async sendToChannel(channel, notificationData){
        try{
            const notification = new Notification({
                ...notificationData,
                channel: channel,
                status: 'sent'
            });

            await notification.save();

            this.io.to(channel).emit('notification', {
                ...notification.toObject(),
                realtime: true
            })
            return notification;
        }catch(error){
            console.log(error);
            throw error;
        }
    }

    getNotificationToken(payload, expiresIn='1h'){
        return jwt.sign(
            {
                type: 'notification',
                ...payload 
            },
            process.env.JWT_SECRET,
            {expiresIn}
        );
    }

    validateNotificationToken(token){
        try{
            return jwt.verify(token, process.env.JWT_SECRET);

        }catch(error){
            console.log('Notification token invalide');
        }
    }
}

module.exports = NotificationService;


