// Middleware to attach user from session to request
export const attachUser = (req, res, next) => {
    if (req.session && req.session.user) {
        req.user = req.session.user;
    } else {
        req.user = null;
    }
    next();
};

// Middleware to require authentication
export const requireAuth = (req, res, next) => {
    if (!req.session.user) {
        return res.status(401).json({ error: 'Unauthorized: Please log in' });
    }
    req.user = req.session.user;
    next();
};

// Middleware to require specific roles
export const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.session.user) {
            return res.status(401).json({ error: 'Unauthorized: Please log in' });
        }
        if (!roles.includes(req.session.user.role)) {
            return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
        }
        req.user = req.session.user;
        next();
    };
};
