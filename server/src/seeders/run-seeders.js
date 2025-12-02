require('dotenv').config();
const { testConnection } = require('../config/database');
const { syncDatabase } = require('../models');
const seedDatabase = require('./seed');

const runSeeders = async () => {
    try {
        console.log('🔄 Connecting to database...');
        await testConnection();

        console.log('🔄 Syncing database...');
        await syncDatabase({ force: true }); // This will drop and recreate tables

        console.log('🔄 Running seeders...');
        await seedDatabase();

        console.log('\n✅ All seeders completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error running seeders:', error);
        process.exit(1);
    }
};

runSeeders();
