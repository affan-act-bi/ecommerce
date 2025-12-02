const { sequelize } = require('../config/database');
const { syncDatabase } = require('../models');

const resetDatabase = async () => {
    try {
        console.log('🔄 Starting database reset...');
        console.log('⚠️  WARNING: This will delete ALL existing data!');

        // Test database connection
        await sequelize.authenticate();
        console.log('✅ Database connection established successfully.');

        // Drop all tables and recreate
        await syncDatabase({
            force: true,  // Drop existing tables
            alter: false
        });

        console.log('✅ Database reset completed successfully!');
        console.log('📊 All tables have been dropped and recreated.');

        // Close connection
        await sequelize.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Database reset failed:', error);
        process.exit(1);
    }
};

// Confirmation prompt
const readline = require('readline');

const confirmReset = () => {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    rl.question('Are you sure you want to reset the database? This will delete ALL data! (yes/no): ', (answer) => {
        if (answer.toLowerCase() === 'yes') {
            rl.close();
            resetDatabase();
        } else {
            console.log('Database reset cancelled.');
            rl.close();
            process.exit(0);
        }
    });
};

// Run if called directly
if (require.main === module) {
    confirmReset();
}

module.exports = resetDatabase;
