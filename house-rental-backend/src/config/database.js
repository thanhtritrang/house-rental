// src/config/database.js - FIXED VERSION
const mysql = require('mysql2');

// Create connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'house_rental_db',
  waitForConnections: true,
  connectionLimit: process.env.DB_CONNECTION_LIMIT || 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

// Promisify for async/await
const promisePool = pool.promise();

// Test database connection
const testConnection = async () => {
  try {
    const connection = await promisePool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

// Query helper function - FIXED to handle LIMIT/OFFSET properly
const query = async (sql, params = []) => {
  try {
    // For queries with LIMIT and OFFSET, use query instead of execute
    // This avoids the prepared statement issue with LIMIT/OFFSET
    if (sql.includes('LIMIT') && sql.includes('OFFSET')) {
      // Replace ? placeholders manually for LIMIT and OFFSET
      let processedSql = sql;
      const processedParams = [];
      
      // Find the LIMIT and OFFSET positions
      const limitMatch = sql.match(/LIMIT\s+\?/);
      const offsetMatch = sql.match(/OFFSET\s+\?/);
      
      if (limitMatch && offsetMatch) {
        // Get the last 2 params (should be limit and offset)
        const limit = params[params.length - 2];
        const offset = params[params.length - 1];
        
        // Replace LIMIT ? OFFSET ? with actual values
        processedSql = sql.replace(/LIMIT\s+\?/, `LIMIT ${parseInt(limit) || 10}`);
        processedSql = processedSql.replace(/OFFSET\s+\?/, `OFFSET ${parseInt(offset) || 0}`);
        
        // Keep other params except the last 2
        for (let i = 0; i < params.length - 2; i++) {
          processedParams.push(params[i]);
        }
        
        const [results] = await promisePool.execute(processedSql, processedParams);
        return results;
      }
    }
    
    // For other queries, use execute normally
    const [results] = await promisePool.execute(sql, params);
    return results;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

// Alternative simpler query function
const querySimple = async (sql, params = []) => {
  try {
    const [results] = await promisePool.query(sql, params);
    return results;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

// Transaction helper
const transaction = async (callback) => {
  const connection = await promisePool.getConnection();
  
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = {
  pool: promisePool,
  query,
  querySimple,
  transaction,
  testConnection,
};