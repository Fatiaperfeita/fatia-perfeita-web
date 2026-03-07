const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const dbPath = path.resolve(__dirname, '../../data/database.sqlite');
const dataDir = path.dirname(dbPath);

if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Function to open database connection
const getDbConnection = async () => {
    return open({
        filename: dbPath,
        driver: sqlite3.Database
    });
};

// Initialize schema if tables don't exist
const initDB = async () => {
    const db = await getDbConnection();
    try {
        const schemaPath = path.resolve(__dirname, 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        // Execute multiple statements
        await db.exec(schema);
        console.log('✅ SQLite Schema initialized successfully');
    } catch (error) {
        console.error('❌ Error initializing SQLite schema:', error);
    } finally {
        await db.close();
    }
};

module.exports = {
    getDbConnection,
    initDB
};
