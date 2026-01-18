// scripts/seed.js
const { Sequelize } = require('sequelize');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

async function runSeeders(reset = false) {
  // Create a Sequelize instance
  const sequelize = new Sequelize({
    dialect: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    username: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'test',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
  });

  try {
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection established');

    const seedersDir = path.join(__dirname, '../src/database/seeders');
    
    // Check if seeders directory exists
    if (!fs.existsSync(seedersDir)) {
      console.log('⚠️  No seeders directory found. Creating...');
      fs.mkdirSync(seedersDir, { recursive: true });
      console.log('📁 Seeders directory created at:', seedersDir);
      console.log('💡 Use: npm run seed:create <name> to create a seeder');
      await sequelize.close();
      process.exit(0);
    }

    // Get all seeder files
    const seederFiles = fs.readdirSync(seedersDir)
      .filter(file => file.endsWith('.js'))
      .sort();

    if (seederFiles.length === 0) {
      console.log('⚠️  No seeder files found in:', seedersDir);
      console.log('💡 Use: npm run seed:create <name> to create a seeder');
      await sequelize.close();
      process.exit(0);
    }

    const queryInterface = sequelize.getQueryInterface();

    // If reset, run all down methods first
    if (reset) {
      console.log('🔄 Resetting seeds...');
      for (const file of seederFiles.reverse()) {
        const seeder = require(path.join(seedersDir, file));
        if (seeder.down) {
          console.log(`⏪ Reverting: ${file}`);
          await seeder.down(queryInterface, Sequelize);
        }
      }
      seederFiles.reverse(); // Restore original order for re-seeding
    }

    // Run all up methods
    console.log('🌱 Running seeders...');
    for (const file of seederFiles) {
      const seeder = require(path.join(seedersDir, file));
      if (seeder.up) {
        console.log(`📝 Seeding: ${file}`);
        await seeder.up(queryInterface, Sequelize);
        console.log(`✅ Seeded: ${file}`);
      }
    }

    console.log('✅ All seeders completed successfully');
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    if (error.sql) {
      console.error('SQL Error:', error.sql);
    }
    console.error(error.stack);
    await sequelize.close();
    process.exit(1);
  }
}

// Check for --reset flag
const reset = process.argv.includes('--reset');
runSeeders(reset);
