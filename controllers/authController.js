const { Usuario } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Controlador para manejar el registro de nuevos usuarios
exports.registrar = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    // Verificamos si el usuario ya existe para evitar duplicados
    const usuarioExistente = await Usuario.findOne({ where: { email } });
    if (usuarioExistente) {
      return res.status(400).json({ mensaje: 'El correo ya está registrado' });
    }

    // Hasheamos la contraseña antes de guardarla para que sea seguro
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const nuevoUsuario = await Usuario.create({
      nombre,
      email,
      password: passwordHash
    });

    res.status(201).json({ mensaje: 'Usuario creado con éxito', usuarioId: nuevoUsuario.id });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ mensaje: 'Error interno del servidor al registrar' });
  }
};

// Controlador para el inicio de sesión
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Buscamos al usuario por su email
    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) {
      return res.status(400).json({ mensaje: 'Credenciales inválidas' });
    }

    // Comparamos la contraseña ingresada con la guardada
    const esCorrecta = await bcrypt.compare(password, usuario.password);
    if (!esCorrecta) {
      return res.status(400).json({ mensaje: 'Credenciales inválidas' });
    }

    // Generamos el token JWT
    const token = jwt.sign(
      { id: usuario.id, nombre: usuario.nombre },
      process.env.JWT_SECRET || 'kanban_secret_key',
      { expiresIn: '24h' }
    );

    // Lo guardamos en una cookie para el frontend y también lo enviamos por JSON
    res.cookie('token', token, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
    res.json({ mensaje: 'Login exitoso', token });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ mensaje: 'Error al intentar iniciar sesión' });
  }
};
