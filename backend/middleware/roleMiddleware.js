const roleMiddleware = (allowedRoles) => {
    if (!Array.isArray(allowedRoles)) {
        throw new Error('allowedRoles must be an array');
    }
    
    return (req, res, next) => {
        console.log('Role middleware executing');
        console.log('User:', req.user);
        console.log('Allowed roles:', allowedRoles);

        if (!req.user) {
            return res.status(401).json({ message: "No user found in request" });
        }

        if (!req.user.role) {
            return res.status(401).json({ message: "No role found for user" });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ 
                message: "Access denied: insufficient role",
                userRole: req.user.role,
                requiredRoles: allowedRoles
            });
        }
        next();
    };
};
module.exports = roleMiddleware;
