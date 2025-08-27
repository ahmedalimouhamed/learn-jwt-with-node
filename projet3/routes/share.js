const express = require('express');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
const {v4: uuidv4} = require('uuid');

const router = express.Router();

router.post('/generate-link', (req, res) => {
    const {fileId, fileName, expiresIn='24', maxDownloads=5, password} = req.body;

    const sharePayload = {
        shareId: uuidv4(),
        fileId,
        fileName,
        maxDownloads,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        
    };

    if(password){
        sharePayload.passwordProtected = true;
    }

    const token = jwt.sign(
        sharePayload,
        process.env.JWT_SECRET,
        {expiresIn}
    );

    res.json({
        success: true,
        shareLink: `http://localhost:3000/download/${token}`,
        token,
        expiresAt: sharePayload.expiresAt
    })
});

router.get('/download/:token', (req, res) => {
    try{
        const {token} = req.params;
        const {password} = req.query;

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if(decoded.passwordProtected && !password){
            return res.status(401).json({
                error: 'Mot de passe requis'
            })
        }

        if(decoded.downloadCount >= decoded.maxDownloads){
            return res.status(403).json({
                error: 'Nombre maximum de téléchargements atteint'
            })
        }

        if(new Date(decoded.expiresAt) < new Date()){
            return res.status(403).json({
                error: 'Lien expiré'
            })
        }

        decoded.dowloadCount++;

        const filePath = path.join(__dirname, '..storage/files', decoded.fileId);

        if(!fs.existsSync(filePath)){
            return res.status(404).json({error: 'Ficher non trouvé'})
        }

        res.download(filePath, decoded.fileName)

        
    }catch(error){
        console.log(error);
        return res.status(500).json({message: 'Erreur lors du téléchargement du fichier'});
    }
});

router.get('/info/:token', (req, res) => {
    try{
        const {token} = req.params;
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        res.json(({
            fileName: decoded.filename,
            createdAt: decoded.createdAt,
            expiresAt: decoded.expiresAt,
            downloadCount: decoded.downloadCount,
            maxDownloads: decoded.maxDownloads,
            passwordProtected: decoded.passwordProtected || false
        }))

        
    }catch(error){
        console.log(error);
        return res.status(500).json({message: 'Erreur lors de la récupération des informations du partage'});
    }
})

module.exports = router;
