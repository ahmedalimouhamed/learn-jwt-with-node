const express = require('express');
const multer = require('multer');
const path = require('path');
const jwt = require('jsonwebtoken');
const {checkFilePermission} = require('../middleware/fileAuth');

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) =>{
        cb(null, 'storage/files')
    },
    filename: (req, file, cb) =>{
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const upload = multer({storage});

router.post('/upload', upload.single('file'),(req, res) => {
    const {permissions = ['read']} = req.body;
    const fileToken = jwt.sign(
        {
            fileId: req.file.filename,
            originalName: req.file.originalname,
            permissions: Array.isArray(permissions) ? permissions : [permissions],
            uploadDate: new Date().toISOString(),
        },
        process.env.JWT_SECRET,
        {expiresIn: '365d'}
    );

    res.json({
        success: true,
        fileId: req.file.filename,
        token: fileToken,
        permissions
    });
});

router.get('/list', checkFilePermission('read'), (req, res) => {
    res.json({
        files: [
            {
                id: 'file1',
                name: 'document.pdf',
                permissions: ['read', 'download'],
                shared: true
            }
        ]
    })
});

router.put('/:fileId/permissions', checkFilePermission('admin'), (req, res) => {
    const {fileId} = req.params;
    const {permissions, expiresIn} = req.body;

    const newToken = jwt.sign(
        {
            fileId,
            permissions,
            updatedAt: new Date().toISOString()
        },
        process.env.JWT_SECRET,
        {expiresIn: expiresIn || '365d'}
    );

    res.json({
        success: true,
        newToken,
        permissions
    })
})

module.exports = router;