const User = require('../models/user.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs'); 
const CustomError = require('../utils/CustomError');

const sanitizeUser = (user) => {
    
    const userObject = user.toObject ? user.toObject({ virtuals: true }) : user;
    delete userObject.password;
    delete userObject.__v;
    return userObject;
};

class AuthService {
    
    generateToken(userId, role) {

        return jwt.sign(
            { id: userId, role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '1d' } 
        );
    }
    
    async register(username, email, password, role = 'user') {

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw new CustomError('User with this email already exists', 400);
        }

        const newUser = new User({ username, email, password, role });
        const user = await newUser.save(); 

        
        const token = this.generateToken(user._id, user.role);

        
        return { token, user: sanitizeUser(user) };
    }


    async login(email, password) {
        
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            throw new CustomError('Invalid credentials', 401);
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            throw new CustomError('Invalid credentials', 401);
        }

        const token = this.generateToken(user._id, user.role);

        return { token, user: sanitizeUser(user) };
    }
}

module.exports = new AuthService();