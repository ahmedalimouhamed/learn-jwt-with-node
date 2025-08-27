const express = require('express');
const authenticateToken = require('../middleware/auth');
const Notification = require('../models/Notification');
const NotificationService = require('../services/notificationService');

const router = express.Router();

router.get('/', authenticateToken, async(req, res) => {
    try{
        const {page = 1, limit=20, unread} = req.query;

        const filter = {recipient: req.user.userId};

        if(unread === 'true'){
            filter.read = false;
        }

        const notifications = await Notification.find(filter)
            .sort({createsAt: -1})
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Notification.countDocuments(filter);

        res.json({
            notifications, 
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page
        })
    }catch(error){
        console.log(error);
        res.status(500).json({message: 'Erreur lors de la récupération des notifications'});
    }
});

router.patch('/:id/read', authenticateToken, async(req, res) => {
    try{
        const notification = await Notification.findOneAndUpdate(
            {_id: req.params.id, recipient: req.user.userId},
            {read: true, readAt: new Date()},
            {new: true}
        );

        if(!notification){
            return res.status(404).json({error: 'Notification non trouvée'});
        }
        
        res.json(notification);
    }catch(error){
        console.log(error);
        res.status(500).json({message: 'Erreur lors de la lecture de la notification'});
    }
});

router.post('/', authenticateToken, async(req, res) => {
    try{
        const {title, message, type, data} = req.body;

        const notification = new Notification({
            title,
            message,
            type,
            data,
            sender: req.user.userId,
            recipient: req.user.userId
        });

        await notification.save();

        req.app.get('io').to(`user_${req.user.userId}`).emit('notification', notification);
        res.status(201).json(notification);
    }catch(error){
        console.log(error);
        res.status(500).json({message: 'Erreur lors de la création de la notification'});
    }
});

router.post('/generate-token', authenticateToken, async(req, res) => {
    try{
        const {permission, expiresIn} = req.body;

        const notificationService = new NotificationService(req.app.get('io'));
        const token = notificationService.generateNotificationToken(
            {
                userId: req.user.userId,
                permissions: permissions || ['send', 'receive'],
                scope: 'notifications'
            },
            expiresIn || '24h'
        );

        res.json({token});
    }catch(error){
        console.log(error);
        res.status(500).json({message: 'Erreur lors de la génération du token'});
    }
});

module.exports = router;