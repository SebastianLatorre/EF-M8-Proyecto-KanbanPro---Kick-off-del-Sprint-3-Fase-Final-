const { Tablero, Lista, Tarjeta } = require('../models');

// Obtener todos los tableros del usuario logueado
exports.obtenerTableros = async (req, res) => {
  try {
    const tableros = await Tablero.findAll({
      where: { usuarioId: req.usuario.id },
      include: [
        {
          model: Lista,
          as: 'listas',
          include: [{ model: Tarjeta, as: 'tarjetas' }]
        }
      ],
      order: [
          [{ model: Lista, as: 'listas' }, 'orden', 'ASC']
      ]
    });
    res.json(tableros);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener tableros' });
  }
};

// Crear un nuevo tablero
exports.crearTablero = async (req, res) => {
  try {
    const { titulo, descripcion } = req.body;
    const nuevoTablero = await Tablero.create({
      titulo,
      descripcion,
      usuarioId: req.usuario.id
    });
    res.status(201).json(nuevoTablero);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear el tablero' });
  }
};

// Actualizar un tablero
exports.actualizarTablero = async (req, res) => {
  try {
    const id = req.params.id || req.body.id;
    const { titulo, descripcion } = req.body;
    
    if (!id) return res.status(400).json({ mensaje: 'ID de tablero requerido' });

    const tablero = await Tablero.findOne({ where: { id, usuarioId: req.usuario.id } });
    if (!tablero) return res.status(404).json({ mensaje: 'Tablero no encontrado' });

    tablero.titulo = titulo || tablero.titulo;
    tablero.descripcion = descripcion || tablero.descripcion;
    await tablero.save();
    
    res.json(tablero);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar el tablero' });
  }
};

// Eliminar un tablero
exports.eliminarTablero = async (req, res) => {
  try {
    const id = req.params.id || req.body.id;
    if (!id) return res.status(400).json({ mensaje: 'ID de tablero requerido' });

    const tablero = await Tablero.findOne({ where: { id, usuarioId: req.usuario.id } });
    if (!tablero) return res.status(404).json({ mensaje: 'Tablero no encontrado' });

    await tablero.destroy();
    res.json({ mensaje: 'Tablero eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar el tablero' });
  }
};
