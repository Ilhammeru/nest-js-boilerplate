// scripts/migrate.js
const { Sequelize } = require('sequelize');
const { Umzug, SequelizeStorage } = require('umzug');
const path = require('path');
require('dotenv').config();

async function runMigrations(command = 'up') {
  // Create a Sequelize instance (connection only, no models)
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

    // Configure Umzug
    const umzug = new Umzug({
      migrations: {
        glob: path.join(__dirname, '../src/database/migrations/*.js'),
        resolve: ({ name, path, context }) => {
          const migration = require(path);
          return {
            name,
            up: async () => migration.up(context, Sequelize),
            down: async () => migration.down(context, Sequelize),
          };
        },
      },
      context: sequelize.getQueryInterface(),
      storage: new SequelizeStorage({ sequelize }),
      logger: console,
    });

    // Execute command
    switch (command) {
      case 'up':
        await umzug.up();
        console.log('✅ All migrations completed successfully');
        break;
        
      case 'down':
        await umzug.down();
        console.log('✅ Last migration reverted');
        break;
        
      case 'status':
        const executed = await umzug.executed();
        const pending = await umzug.pending();
        
        console.log('\n📊 Migration Status:');
        console.log(`✅ Executed: ${executed.length} migrations`);
        console.log(`⏳ Pending: ${pending.length} migrations\n`);
        
        if (pending.length > 0) {
          console.log('Pending migrations:');
          pending.forEach(m => console.log(`  - ${m.name}`));
        }
        break;
        
      case 'create':
        console.log('Use: npm run migration:create <name>');
        break;
        
      default:
        console.log(`Unknown command: ${command}`);
        console.log('Available commands: up, down, status');
    }

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    if (error.sql) {
      console.error('SQL Error:', error.sql);
    }
    await sequelize.close();
    process.exit(1);
  }
}

// Get command from CLI
const command = process.argv[2] || 'up';
runMigrations(command);