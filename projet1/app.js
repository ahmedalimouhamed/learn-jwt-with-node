const express = require('express');
const app = express();
const port = 3000;

app.use(express.json());

app.get('/', (req, res) => {
    res.send('Serveur JWT fonctionne!')
})

app.listen(port, () => {
    console.log(`Server is running on port ${port}`)
})

let users = [];

const findUserByEmail = (email) => {
    return users.find(user => user.email === email);
}

const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const JWT_SECRET = 'secretKey';

app.post('/register', async(req, res) => {
    console.log(req.body);
    try{
        const {email, password} = req.body;

        if(!email || !password){
            return res.status(400).json({
                message: 'Email et mot de passe requis'
            })
        }

        if(findUserByEmail(email)){
            return res.status(400).json({
                message: 'Utilisateur déja existant'
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = {
            id: users.length + 1,
            email,
            password: hashedPassword
        }

        users.push(newUser);

        const token = jwt.sign(
            {userId: newUser.id, email: newUser.email},
            JWT_SECRET,
            {expiresIn: '1h'}
        );

        res.status(201).json({
            message: 'Utilisateur créé avec succès',
            token,
            user: {id: newUser.id, email: newUser.email}
        });

    }catch(error){
        console.log(error);
        res.status(500).send('Error registering user');
    }
});

app.post('/login', async(req, res) => {
    try{
        const {email, password} = req.body;

        if(!email || !password){
            return res.status(400).json({
                message: 'Email et mot de passe requis'
            })
        }

        const user = findUserByEmail(email);

        if(!user){
            return res.status(401).json({
                message: 'Identifiants invalides'
            })
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if(!validPassword){
            return res.status(401).json()({
                message: 'Identifiants invalides'
            });
        }

        const token = jwt.sign(
            {userId: user.id, email: user.email},
            JWT_SECRET,
            {expiresIn: '1h'}
        );

        res.json({
            message: 'Connextion réussie',
            token,
            user: {id: user.id, email: user.email}
        })
        
    }catch(error){
        console.log(error);
        res.status(500).send('Error logging in');
    }
});

const authenticateToken= (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if(!token){
        return res.status(401).json({message: 'token manquant'});
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if(err){
            return res.status(403).json({message: 'token invalide'});
        }

        req.user = decoded;
        next();
    })
    
}

app.get('/profile', authenticateToken, (req, res) => {
    res.json({
        message: 'accès authorisé à la resource protégée',
        user: req.user
    })
})

