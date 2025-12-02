const { sequelize } = require('../config/database');
const { syncDatabase } = require('../models');

const runMigrations = async () => {
    try {
        console.log('🔄 Starting database migrations...');

        // Test database connection
        await sequelize.authenticate();
        console.log('✅ Database connection established successfully.');

        // Run migrations (sync database)
        await syncDatabase({
            force: false, // Don't drop existing tables
            alter: true   // Alter tables to match models
        });

        console.log('✅ Database migrations completed successfully!');

        // Close connection
        await sequelize.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
};

// Run if called directly
if (require.main === module) {
    runMigrations();
}

module.exports = runMigrations;
