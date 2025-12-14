const AuthService = require('../services/auth.service');
const asyncHandler = require('express-async-handler');

class AuthController {
    
    async login(req, res, next) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ message: 'Email and password are required' });
            }
            
            const result = await AuthService.login(email, password);

            res.status(200).json({
                message: 'Login successful',
                ...result,
            });

        } catch (error) {
            next(error); 
        }
    }
    
    register = asyncHandler(async (req, res) => { 
        const { username, email, password, role } = req.body;
        
        const { token, user } = await AuthService.register(username, email, password, role); 

        res.status(201).json({ 
            token, 
            user: { 
                _id: user._id, 
                username: user.username, 
                email: user.email, 
                role: user.role 
            } 
        });
    });
}

module.exports = new AuthController();