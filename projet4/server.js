require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const notificationRoutes = require('./routes/notifications');
const adminRoutes = require('./routes/admin');

const {authenticateSocket} = require('./middleware/socketAuth');
const NotificationService = require('./services/notificationService');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connecté à MongoDB'))
    .catch(err => console.error('Erreur MongoDB : ', err));

app.use('/api/auth', authRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

io.use(authenticateSocket);

io.on('connection', (socket) => {
    console.log('Utilisateur connecté : ', socket.user.username);

    socket.joit(`user_${socket.user.userId}`);

    socket.on('subscribe', (data) => {
        socket.join(data.channel);
        console.log(`Utilisateur ${socket.user.userId} abonné à ${data.channel}`);
    });

    socket.on('unsubscribe', (data) => {
        socket.leave(data.channel);
    });

    socket.on('disconnect', () => {
        console.log('Utilisateur séconnecté : ', socket.user.username);
    });
});

const notificationService = new NotificationService(io);

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})