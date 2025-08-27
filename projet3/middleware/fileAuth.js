const jwt = require('jsonwebtoken');

const checkFilePermission = (requirePermission) => {
    return (req, res, next) => {
        try{
            const authHeader = req.headers['authorization'];
            const token = authHeader && authHeader.split(' ')[1];

            if(!token){
                return res.status(401).json({error: 'Token manquant'})
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            if(decoded.permissions && decoded.permissions.includes(requiredPermission)){
                req.user = decoded;
                next();
            }else{
                res.status(403).json({error: 'Permission insuffisantes'})
            }
            
        }catch(error){
            console.log(error);
            return res.status(500).json({message: 'Erreur lors de la vérification des permissions'});
        }
    }
}

const validateShareToken = (req, res, next) => {
    try{
        const token = req.params.token || req.body.token;
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.shareInfo = decoded;
        next();

    }catch(error){
        console.log(error);
        return res.status(500).json({message: 'Erreur lors de la vérification du token de partage'});
    }
}

module.exports = {
    checkFilePermission,
    validateShareToken
}

