const express = require('express');
const router = express.Router();
const boardController = require('../controllers/boardController');
const listController = require('../controllers/listController');
const cardController = require('../controllers/cardController');
const authMiddleware = require('../middleware/authMiddleware');

// Protegemos todas las rutas de la API con el middleware de JWT
router.use(authMiddleware);

// Rutas para Tableros
router.get('/tableros', boardController.obtenerTableros);
router.post('/tableros', boardController.crearTablero);
router.put('/tableros', boardController.actualizarTablero);
router.put('/tableros/:id', boardController.actualizarTablero);
router.delete('/tableros', boardController.eliminarTablero);
router.delete('/tableros/:id', boardController.eliminarTablero);

// Rutas para Listas
router.post('/tableros/:tableroId/listas', listController.crearLista);
router.put('/tableros/:tableroId/listas', listController.actualizarLista);
router.put('/tableros/:tableroId/listas/:id', listController.actualizarLista);
router.delete('/tableros/:tableroId/listas', listController.eliminarLista);
router.delete('/tableros/:tableroId/listas/:id', listController.eliminarLista);

// Rutas para Tarjetas
router.post('/listas/:listaId/tarjetas', cardController.crearTarjeta);
router.put('/listas/:listaId/tarjetas', cardController.actualizarTarjeta);
router.put('/listas/:listaId/tarjetas/:id', cardController.actualizarTarjeta);
router.delete('/listas/:listaId/tarjetas', cardController.eliminarTarjeta);
router.delete('/listas/:listaId/tarjetas/:id', cardController.eliminarTarjeta);

module.exports = router;
