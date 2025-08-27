const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3,
        maxlength: 30,
        match: [/^[a-zA-Z0-9_]+$/, 'Nom d\'utilisateur invalide']
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, 'Email invalide']
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    role: {
        type: String,
        enum: ['user', 'admin', 'moderator'],
        default: 'user'
    },
    isOnline: {
        type: Boolean,
        default: false
    },
    lastSeen: {
        type: Date,
        default: Date.now
    },
    socrtId: {
        type: String,
        default: null
    },
    notificationPreferences: {
        email: {type: Boolean, default: true},
        push: {type: Boolean, default: true},
        sound: {type: Boolean, default: true}
    },
    profile: {
        firstName: String,
        lastName: String,
        avatar: String,
        bio: {type: String, maxlength:500}
    },
    devices: [{
        token: String,
        platform: String,
        lastActive: Date
    }],
    status: {
        type: String,
        enum: ['active', 'inactive', 'suspended'],
        default: 'active'
    }
}, {
    timestamps: true
});
/*
userSchema.index({username: 1});
userSchema.index({email: 1});
userSchema.index({isOnline: 1});
userSchema.index({'devices.lastActive': 1});
*/
userSchema.pre('save', async function(next){
    if(!this.isModified('password')) return next();

    try{
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    }catch(error){
        console.log(error);
        next(error);
    }
});

userSchema.methods.comparePassword = async function(candidatePassword){
    return await bcrypt.compare(candidatePassword, this.password);
}

userSchema.methods.generateAuthToken = async function(){
    const jwt = require('jsonwebtoken');
    return jwt.sign(
        {
            userId: this._id,
            username: this.username,
            email: this.email,
            role: this.role
        },
        process.env.JWT_SECRET,
        {expiresIn: process.env.JWT_EXPIRES_IN || '24h'}
    )
}

userSchema.methods.toJSON = function(){
    const user = this.toObject();
    delete user.password;
    delete user.__v;
    return user;
}

userSchema.statics.findByUsernameOrEmail = function(identifier){
    return this.findOne({
        $or: [
            {username: identifier},
            {email: identifier.toLowerCase()}
        ]
    })
}

module.exports = mongoose.model('User', userSchema);
