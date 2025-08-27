const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authenticateSocket = async (socket, next) => {
    try{
        const token = socket.handshake.auth.token;

        if(!token){
            return next(new Error('Authentication error : token missing'));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select('-password');

        if(!user){
            return next(new Error('Authenticationerror : User not found!'))
        }

        socket.user = {
            userId: user._id.toString(),
            username: user.username,
            email: user.email,
            role: user.role
        };

        next();

    }catch(error){
        console.log(error);
        next(new Error('Authentication failed'));
    }
}

module.exports = {authenticateSocket};