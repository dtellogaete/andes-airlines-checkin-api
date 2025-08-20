/* Importar mysql2/promise */
const mysql = require('mysql2/promise');
const { get } = require('./middlewares');

/* Dotenv */
require('dotenv').config();

/* Connection settings */
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306, // Puerto por defecto MySQL
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/* Probar conexión */
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Conexión a la DB exitosa!');
    connection.release(); // liberar conexión
  } catch (err) {
    console.error('❌ Error conectando a la DB:', err.message);
  }
}

testConnection();

/* Get flight por ID */
const getFlight = async (flightId) => {
  try {
    const query = `
      SELECT 
        f.flight_id,
        f.takeoff_date_time,
        f.takeoff_airport,
        f.landing_date_time,
        f.landing_airport,
        f.airplane_id
      FROM flight f
      WHERE f.flight_id = ?`;

    const [rows] = await pool.query(query, [flightId]);
    return rows[0];
  } catch (error) {
    throw error;
  }
};

const getPassengersByFlight = async (flightId) => {
  const query = `
    SELECT 
      p.passenger_id,
      p.name,
      p.dni,
      p.age,
      p.country,
      b.boarding_pass_id,
      b.seat_type_id,
      b.seat_id
    FROM passenger p
    JOIN boarding_pass b ON p.passenger_id = b.passenger_id
    WHERE b.flight_id = ?`;
  
  const [rows] = await pool.query(query, [flightId]);
  return rows; // TODOS los pasajeros
};

const getSeatsBtAirplane = async (airplaneId) => {
  const query = `
    SELECT
        s.seat_id,
        s.seat_type_id,
        s.seat_row,
        s.seat_column
    FROM seat s    
    WHERE s.airplane_id = ?`;

    const [rows] = await pool.query(query, [airplaneId]);
    return rows; 
}   


/* Get all flights */
const getFlights = async () => {
  try {
    const query = `
      SELECT 
        *
      FROM flights f`;

    const [rows] = await pool.query(query); // no necesitamos parámetros
    return rows; // devuelve todos los vuelos
  } catch (error) {
    throw error;
  }
};
/* Exportar funciones para usar en Express */
module.exports = {
  getFlight,
  getPassengersByFlight,
  getSeatsBtAirplane,
  pool
};
