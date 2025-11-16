const sql = require('mssql');
require('dotenv').config();

const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: 'localhost',
    database: process.env.DB_DATABASE,
    port: 1433,
    options:{
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true
    },
    connectionTimeout: 30000,
    requestTimeout: 30000
};

let pool;

const connectDB = async () => {
    try{
        console.log('Attempting connection to:', config.server, 'port:', config.port);
        pool = await sql.connect(config);
        console.log('✅ Connected to MS SQL Server');
        return pool;
    } catch(error){
        console.log('❌ CONNECTION ERROR:', error.message);

        console.log('🔄 Trying with instance name...');
        const altConfig = {
            ...config,
            server: 'localhost\\SQLEXPRESS',
            options: {
                ...config.options,
                instanceName: 'SQLEXPRESS'
            }
        };

        try {
            pool = await sql.connect(altConfig);
            console.log('✅ Connected with instance name!');
            return pool;
        } catch(err2) {
            console.log('❌ Both methods failed:', err2.message);
            process.exit(1);
        }
    }
};

const getPool = () => {
    if(!pool){
        throw new Error('Database connection not initialized');
    }
    return pool;
};

module.exports = {connectDB, getPool, sql};