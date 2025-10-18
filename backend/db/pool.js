const { Pool } = require('pg');

// Configuración de la conexión a PostgreSQL usando variables de entorno
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    // Permite la ejecución de queries sin tener que llamar a pool.connect() y pool.release() explícitamente
});

// Mensaje de conexión exitosa (opcional pero útil)
pool.on('connect', () => {
    console.log('Conectado exitosamente a PostgreSQL.');
});

// Manejo de errores fatales
pool.on('error', (err) => {
    console.error('Error fatal de cliente/pool de PostgreSQL:', err);
    // Terminar el proceso si hay un error crítico de la DB
    process.exit(-1); 
});

// Exporta el objeto pool para que pueda ser utilizado por los modelos
module.exports = {
    query: (text, params) => pool.query(text, params),
    getClient: (callback) => {
        pool.connect((err, client, done) => {
            callback(err, client, done);
        });
    }
};
