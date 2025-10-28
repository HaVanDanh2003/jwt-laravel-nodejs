const axios = require('axios');
const jwt = require('jsonwebtoken');

// Cache user info
const userCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 phút

async function authMiddleware(req, res, next) {
    console.log('='.repeat(60));
    console.log(`[AUTH] Checking auth for: ${req.method} ${req.path}`);
    console.log(`[AUTH] All cookies:`, req.cookies);
    console.log(`[AUTH] jwt_token cookie:`, req.cookies.jwt_token);
    console.log('='.repeat(60));

    console.log(`[AUTH] Checking auth for: ${req.method} ${req.path}`);
    
    try {
        const token = req.cookies.jwt_token;
        
        if (!token) {
            console.log('[AUTH] No token found, redirecting to Laravel login');
            return res.redirect(process.env.LARAVEL_LOGIN_URL || 'http://localhost:8000/login');
        }

        console.log('[AUTH] Token found, verifying...');

        // 1. Verify token locally
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
            console.log('[AUTH] Token verified successfully, userId:', decoded.sub);
        } catch (err) {
            console.error('[AUTH] Token verification failed:', err.message);
            res.clearCookie('jwt_token');
            return res.redirect(process.env.LARAVEL_LOGIN_URL || 'http://localhost:8000/login');
        }

        const userId = decoded.sub;

        // 2. Check cache
        const cached = userCache.get(userId);
        if (cached && (Date.now() - cached.timestamp < CACHE_TTL)) {
            console.log('[AUTH] User found in cache');
            req.user = cached.user;
            return next();
        }

        // 3. Fetch user info from Laravel
        console.log('[AUTH] Fetching user info from Laravel API...');
        try {
            const response = await axios.get(
                `${process.env.LARAVEL_API_URL}/user-info`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    },
                    timeout: 5000
                }
            );

            const user = response.data;
            console.log('[AUTH] User info fetched:', user.email);
            
            // Save to cache
            userCache.set(userId, {
                user: user,
                timestamp: Date.now()
            });

            req.user = user;
            return next();

        } catch (error) {
            console.error('[AUTH] Failed to fetch user info:', error.message);
            
            // Fallback: use token info
            req.user = {
                id: userId,
                name: 'User',
                email: 'unknown@email.com'
            };
            return next();
        }

    } catch (error) {
        console.error('[AUTH] Middleware error:', error.message);
        res.clearCookie('jwt_token');
        return res.redirect(process.env.LARAVEL_LOGIN_URL || 'http://localhost:8000/login');
    }
}

function clearUserCache(userId) {
    userCache.delete(userId);
}

module.exports = { authMiddleware, clearUserCache };