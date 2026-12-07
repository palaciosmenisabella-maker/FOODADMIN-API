
const jwt = require('jsonwebtoken');

// Verifica que el usuario tenga un token válido
const verifyToken = (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ')
        ? header.slice(7)
        : null;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Token requerido'
        });
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Token inválido o expirado'
        });
    }
};

// Verifica que el usuario tenga el rol autorizado
const verifyRole = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({
            success: false,
            message: 'No tienes permiso para esta acción'
        });
    }

    next();
};

module.exports = { verifyToken, verifyRole };
