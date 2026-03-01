const axios = require('axios');
require('dotenv').config();

const BASE_URL = 'http://localhost:3000';
let token = '';
let tableroId = null;
let listaId = null;
let tarjetaId = null;

const testUser = {
  nombre: 'Verify User',
  email: `verify_${Date.now()}@example.com`,
  password: 'Password123'
};

async function runTests() {
  console.log('🚀 Iniciando verificación completa de KanbanPro...\n');

  try {
    // 1. Registro
    console.log('--- Probando Registro ---');
    const regRes = await axios.post(`${BASE_URL}/api/auth/register`, testUser);
    console.log('✅ Registro exitoso:', regRes.data.mensaje);

    // 2. Login
    console.log('\n--- Probando Login ---');
    const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: testUser.email,
      password: testUser.password
    });
    token = loginRes.data.token;
    console.log('✅ Login exitoso, token obtenido.');

    const authHeader = { headers: { Authorization: `Bearer ${token}` } };

    // 3. Seguridad (Prueba sin token)
    console.log('\n--- Probando Seguridad (Middleware) ---');
    try {
      await axios.get(`${BASE_URL}/api/tableros`);
    } catch (err) {
      if (err.response && err.response.status === 401) {
        console.log('✅ Acceso denegado correctamente sin token (401).');
      } else {
        throw new Error('Error en prueba de seguridad');
      }
    }

    // 4. CRUD Tableros
    console.log('\n--- Probando CRUD Tableros ---');
    const createTabRes = await axios.post(`${BASE_URL}/api/tableros`, {
      titulo: 'Tablero de Verificación',
      descripcion: 'Prueba automática'
    }, authHeader);
    tableroId = createTabRes.data.id;
    console.log('✅ Tablero creado (ID:', tableroId, ')');

    const getTabRes = await axios.get(`${BASE_URL}/api/tableros`, authHeader);
    console.log('✅ Tableros obtenidos:', getTabRes.data.length);

    await axios.put(`${BASE_URL}/api/tableros/${tableroId}`, {
      titulo: 'Tablero Actualizado'
    }, authHeader);
    console.log('✅ Tablero actualizado.');

    // 5. CRUD Listas
    console.log('\n--- Probando CRUD Listas ---');
    const createListRes = await axios.post(`${BASE_URL}/api/tableros/${tableroId}/listas`, {
      titulo: 'Lista de Prueba',
      orden: 1
    }, authHeader);
    listaId = createListRes.data.id;
    console.log('✅ Lista creada (ID:', listaId, ')');

    await axios.put(`${BASE_URL}/api/tableros/${tableroId}/listas/${listaId}`, {
      titulo: 'Lista Actualizada'
    }, authHeader);
    console.log('✅ Lista actualizada.');

    // 6. CRUD Tarjetas
    console.log('\n--- Probando CRUD Tarjetas ---');
    const createCardRes = await axios.post(`${BASE_URL}/api/listas/${listaId}/tarjetas`, {
      titulo: 'Tarjeta de Prueba',
      contenido: 'Contenido verificado'
    }, authHeader);
    tarjetaId = createCardRes.data.id;
    console.log('✅ Tarjeta creada (ID:', tarjetaId, ')');

    await axios.put(`${BASE_URL}/api/listas/${listaId}/tarjetas/${tarjetaId}`, {
      titulo: 'Tarjeta Actualizada'
    }, authHeader);
    console.log('✅ Tarjeta actualizada.');

    // 7. Eliminación (Opcional, pero bueno para limpiar)
    console.log('\n--- Probando Eliminaciones ---');
    await axios.delete(`${BASE_URL}/api/listas/${listaId}/tarjetas/${tarjetaId}`, authHeader);
    console.log('✅ Tarjeta eliminada.');
    await axios.delete(`${BASE_URL}/api/tableros/${tableroId}/listas/${listaId}`, authHeader);
    console.log('✅ Lista eliminada.');
    await axios.delete(`${BASE_URL}/api/tableros/${tableroId}`, authHeader);
    console.log('✅ Tablero eliminado.');

    console.log('\n✨ ¡TODAS LAS FUNCIONALIDADES DE LA API PASARON LAS PRUEBAS! ✨');

  } catch (error) {
    console.error('\n❌ Error durante la verificación:', error.response ? error.response.data : error.message);
    process.exit(1);
  }
}

runTests();
