const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authenticateToken = async (req, res, next) => {
    try{
        const authHeader = req.headers['authorization'];
        const token = authHeader.split(' ')[1];

        if(!token){
            return res.status(401).json({message: 'Token manquant'});
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.userId).select('-password');

        if(!user || !user.isActive){
            return res.status(401).json({message: 'Token invalide'});
        }

        req.user = user;
        next();
    }catch(error){
        console.log(error);
        res.status(401).json({message: 'Token invalide'});
    }
}

module.exports = authenticateToken;