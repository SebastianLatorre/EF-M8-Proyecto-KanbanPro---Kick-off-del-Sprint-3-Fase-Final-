const jwt = require('jsonwebtoken');

// Middleware manual para verificar la autenticidad del token
const authMiddleware = (req, res, next) => {
  // El token puede venir en las cookies o en el header Authorization
  const token = req.cookies.token || (req.headers.authorization && req.headers.authorization.split(' ')[1]);

  if (!token) {
    // Si es una petición de API, devolvemos JSON
    if (req.path.startsWith('/api')) {
      return res.status(401).json({ mensaje: 'No hay token, autorización denegada' });
    }
    // Si es una petición de vista, redirigimos al login
    return res.redirect('/login');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'kanban_secret_key');
    req.usuario = decoded; // Guardamos los datos del usuario en la request
    next();
  } catch (error) {
    if (req.path.startsWith('/api')) {
      return res.status(401).json({ mensaje: 'Token no válido' });
    }
    return res.redirect('/login');
  }
};

module.exports = authMiddleware;
