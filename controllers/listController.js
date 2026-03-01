const { Lista, Tarjeta, Tablero } = require('../models');

// Crear una lista dentro de un tablero
exports.crearLista = async (req, res) => {
  try {
    const { tableroId } = req.params;
    const { titulo, orden } = req.body;

    // Verificar que el tablero pertenezca al usuario
    const tablero = await Tablero.findOne({ where: { id: tableroId, usuarioId: req.usuario.id } });
    if (!tablero) return res.status(403).json({ mensaje: 'Acceso denegado a este tablero' });

    const nuevaLista = await Lista.create({
      titulo,
      orden,
      tableroId
    });
    res.status(201).json(nuevaLista);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear la lista' });
  }
};

// Actualizar una lista
exports.actualizarLista = async (req, res) => {
  try {
    const id = req.params.id || req.body.id;
    const { titulo, orden } = req.body;
    
    if (!id) return res.status(400).json({ mensaje: 'ID de lista requerido' });

    const lista = await Lista.findByPk(id, {
        include: [{ model: Tablero, as: 'tablero' }]
    });

    if (!lista || lista.tablero.usuarioId !== req.usuario.id) {
        return res.status(404).json({ mensaje: 'Lista no encontrada o sin permiso' });
    }

    lista.titulo = titulo || lista.titulo;
    lista.orden = orden !== undefined ? orden : lista.orden;
    await lista.save();

    res.json(lista);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar la lista' });
  }
};

// Eliminar una lista
exports.eliminarLista = async (req, res) => {
  try {
    const id = req.params.id || req.body.id || req.query.id;
    if (!id) return res.status(400).json({ mensaje: 'ID de lista requerido' });

    const lista = await Lista.findByPk(id, {
        include: [{ model: Tablero, as: 'tablero' }]
    });

    if (!lista || lista.tablero.usuarioId !== req.usuario.id) {
        return res.status(404).json({ mensaje: 'Lista no encontrada o sin permiso' });
    }

    await lista.destroy();
    res.json({ mensaje: 'Lista eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar la lista' });
  }
};
