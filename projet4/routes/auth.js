const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const {authenticateToken} = require('../middleware/auth');

const router = express.Router();

router.post('/register', async(req, res) => {
    try{
        const {username, email, password} = req.body;

        if(!username || !email || !password){
            return res.status(400).json({message: 'Tous les champs sont obligatoires'});
        }

        const existingUser = await User.findOne({
            $or: [{email}, {username}]
        });

        if(existingUser){
            return res.status(409).json({
                message: 'Utilisateur existant'
            });
        }

        const user = new User({
            username,
            email,
            password
        });

        await user.save();

        const token = jwt.sign(
            {
                userId: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            },

            process.env.JWT_SECRET,
            {expiresIn: process.env.JWT_EXPIRES_IN || '24h'}
        );

        res.status(201).json({
            message: 'Utilisateur créé avec succès',
            token,
            data: {
                user:{
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    role: user.role
                },
                token
            }
        })
    }catch(error){
        console.log(error);
        res.status(500).json({message: 'Erreur lors de la création de l\'utilisateur'});
    }
});

router.post('/login', async(req, res) => {
    try{
        const {identifier, password} = req.body;

        if(!identifier || !password){
            return res.status(400).json({message: 'Tous les champs sont obligatoires'});
        }

        const user = await User.findOne({
            $or: [
                {email: identifier.toLowerCase()},
                {username: identifier}
            ]
        });

        if(!user){
            return res.status(401).json({
                message: 'Identifiant ou mot de passe incorrect'
            })
        }

        if(!user.isActive){
            return res.status(401).json({
                message: 'Compte inactif'
            })
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if(!isPasswordValid){
            return res.status(401).json({
                message: 'Identifiant ou mot de passe incorrect'
            })
        }

        const token = jwt.sign(
            {
                userId: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            },

            process.env.JWT_SECRET,
            {expiresIn: process.env.JWT_EXPIRES_IN || '24h'}
        );

        res.status(200).json({
            message: 'Connexion reussie',
            token,
            data: {
                user:{
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    role: user.role
                },
                token
            }
        })
    }catch(error){
        console.log(error);
        res.status(500).json({message: 'Erreur lors de la connexion de l\'utilisateur'});
    }
});

module.exports = router;
