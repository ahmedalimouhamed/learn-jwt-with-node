const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

router.post('/register', async(req, res) => {
    try{
        const {username, email, password} = req.body;

        const existingUser = await User.findOne({
            $or: [{email}, {username}]
        });

        if(existingUser){
            return res.status(400).json({message: 'Utilisateur existant'});
        }

        const user = new User({username, email, password});
        await user.save();

        const token = jwt.sign(
            {userId: user._id, email: user.email},
            process.env.JWT_SECRET,
            {expiresIn: process.env.JWT_EXPIRES_IN}
        );

        res.status(201).json({
            message: 'Utilisateur créé avec succès',
            token,
            user: {id: user._id, username: user.username, email: user.email}
        })
    }catch(error){
        console.log(error);
        res.status(500).json({message: 'Erreur lors de la création de l\'utilisateur'});
    }
});

router.post('/login', async(req, res) => {
    try{
        const {email, password} = req.body;

        const user = await User.findOne({email});

        if(!user){
            return res.status(401).json({
                message: 'Email ou mot de passe incorrect'
            })
        }

        const validPassword = await user.correctPassword(password, user.password);

        if(!validPassword){
            return res.status(401).json({
                message: 'Email ou mot de passe incorrect'
            })
        }

        const token = jwt.sign(
            {userId: user._id},
            process.env.JWT_SECRET,
            {expiresIn: process.env.JWT_EXPIRES_IN}
        );

        res.json({
            message: 'Connexion réussie',
            token,
            user: {id: user._id, username: user.username, email: user.email}
        })
    }catch(error){
        console.log(error);
        res.status(500).json({message: 'Erreur lors de la connexion de l\'utilisateur'});
    }
})

module.exports = router;
