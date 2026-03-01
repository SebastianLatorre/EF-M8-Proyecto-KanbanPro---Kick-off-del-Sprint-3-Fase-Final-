const express = require('express');
const { engine } = require('express-handlebars');
const path = require('path');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const { sequelize } = require('./models');
const authRoutes = require('./routes/authRoutes');
const apiRoutes = require('./routes/apiRoutes');
const authMiddleware = require('./middleware/authMiddleware');
const { Tablero, Lista, Tarjeta } = require('./models');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuración de Handlebars
app.engine('handlebars', engine({
    defaultLayout: 'main',
    runtimeOptions: {
        allowProtoPropertiesByDefault: true,
        allowProtoMethodsByDefault: true,
    }
}));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api', apiRoutes);

// Rutas de Vistas
app.get('/login', (req, res) => res.render('login'));
app.get('/register', (req, res) => res.render('register'));

app.get('/dashboard', authMiddleware, async (req, res) => {
    try {
        const tableros = await Tablero.findAll({
            where: { usuarioId: req.usuario.id },
            include: [{
                model: Lista,
                as: 'listas',
                include: [{ model: Tarjeta, as: 'tarjetas' }]
            }]
        });
        res.render('dashboard', { usuario: req.usuario, tableros });
    } catch (error) {
        res.status(500).send('Error al cargar el dashboard');
    }
});

app.get('/', (req, res) => res.redirect('/dashboard'));

// Sincronización de base de datos y arranque del servidor
sequelize.sync({ force: false }).then(() => {
    console.log('Base de datos sincronizada');
    app.listen(PORT, () => {
        console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error('No se pudo conectar a la base de datos:', err);
});
