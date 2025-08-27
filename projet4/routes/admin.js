const express = require('express');
const authenticateToken = require('../middleware/auth');
const Notification = require('../models/Notification');
const User = require('../models/User');

const router = express.Router();

const requireAdmin = (req, res, next) => {
    if(req.user.role !== 'admin'){
        return res.status(403).json({message: 'Accès non autorisé'});
    }
    next();
}

router.post('/broaccast', authenticateToken, requireAdmin, async(req, res) => {
    try{
        const {title, message, type} = req.body;

        const users = await User.find({});
        const io = req.app.get(io);

        users.forEach(user => {
            io.to(`user_${user._id}`).emit('notification', {
                title, 
                message,
                type,
                broadcast: true,
                timestamp: new Date(),
            })
        }) 

        
        res.status(201).json({message: `Notification envoyée avec succès à ${users.length} utilisateurs`});
    }catch(error){
        console.log(error);
        res.status(500).json({message: 'Erreur lors de la création de la notification'});
    }
});

router.get('/sats', authenticateToken, requireAdmin, async(req, res) => {
    try{
        const stats = await Notification.aggregate([
            {
                $group: {
                    _id: {
                        type: '$type',
                        read: '$read'
                    },
                    count: { $sum: 1 }
                }
            }
        ]);

        res.json(stats);
    }catch(error){
        console.log(error);
        res.status(500).json({message: 'Erreur lors de la récupération des notifications'});
    }
})

module.exports = router;
