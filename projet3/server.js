require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');

const authRoutes = require('../projet2/routes/auth');
const fileRoutes = require('./routes/files');
const shareRoutes = require('./routes/share');

const app = express();
app.use(express.json());

app.use('/downloads', express.static('storage/files'));

app.use('/apu/auth', authRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/share', shareRoutes);

const storageDir = path.join(__dirname, 'storage/files');

if(!fs.existsSync(storageDir)){
    fs.mkdirSync(storageDir, {recursive: true});
}

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`)
})