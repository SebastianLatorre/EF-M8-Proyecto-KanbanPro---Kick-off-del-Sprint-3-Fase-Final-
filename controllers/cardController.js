const { Tarjeta, Lista, Tablero } = require('../models');

// Crear una tarjeta en una lista
exports.crearTarjeta = async (req, res) => {
  try {
    const { listaId } = req.params;
    const { titulo, contenido } = req.body;

    // Verificar permisos
    const lista = await Lista.findByPk(listaId, {
        include: [{ model: Tablero, as: 'tablero' }]
    });
    if (!lista || lista.tablero.usuarioId !== req.usuario.id) {
        return res.status(403).json({ mensaje: 'Sin permisos sobre esta lista' });
    }

    const nuevaTarjeta = await Tarjeta.create({
      titulo,
      contenido,
      listaId
    });
    res.status(201).json(nuevaTarjeta);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear la tarjeta' });
  }
};

// Actualizar tarjeta
exports.actualizarTarjeta = async (req, res) => {
  try {
    const id = req.params.id || req.body.id;
    const { titulo, contenido } = req.body;
    
    if (!id) return res.status(400).json({ mensaje: 'ID de tarjeta requerido' });

    const tarjeta = await Tarjeta.findByPk(id, {
        include: [{ 
            model: Lista, 
            as: 'lista',
            include: [{ model: Tablero, as: 'tablero' }]
        }]
    });

    if (!tarjeta || tarjeta.lista.tablero.usuarioId !== req.usuario.id) {
        return res.status(404).json({ mensaje: 'Tarjeta no encontrada o sin permiso' });
    }

    tarjeta.titulo = titulo || tarjeta.titulo;
    tarjeta.contenido = contenido || tarjeta.contenido;
    await tarjeta.save();

    res.json(tarjeta);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar la tarjeta' });
  }
};

// Eliminar tarjeta
exports.eliminarTarjeta = async (req, res) => {
  try {
    const id = req.params.id || req.body.id || req.query.id;
    if (!id) return res.status(400).json({ mensaje: 'ID de tarjeta requerido' });

    const tarjeta = await Tarjeta.findByPk(id, {
        include: [{ 
            model: Lista, 
            as: 'lista',
            include: [{ model: Tablero, as: 'tablero' }]
        }]
    });

    if (!tarjeta || tarjeta.lista.tablero.usuarioId !== req.usuario.id) {
        return res.status(404).json({ mensaje: 'Tarjeta no encontrada o sin permiso' });
    }

    await tarjeta.destroy();
    res.json({ mensaje: 'Tarjeta eliminada' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar la tarjeta' });
  }
};
