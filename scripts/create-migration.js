// scripts/create-migration.js
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Get migration name from command line
const migrationName = process.argv[2];

if (!migrationName) {
  console.error('❌ Please provide a migration name');
  console.log('Usage: npm run migration:create <migration-name>');
  console.log('Example: npm run migration:create add-phone-to-users');
  process.exit(1);
}

// Sanitize the name
const sanitizedName = migrationName
  .toLowerCase()
  .replace(/[^a-z0-9]/g, '-')
  .replace(/-+/g, '-')
  .replace(/^-|-$/g, '');

// Create timestamp
const timestamp = new Date()
  .toISOString()
  .replace(/[-:]/g, '')
  .replace(/\..+/, '')
  .slice(0, 14); // YYYYMMDDHHMMSS

const fileName = `${timestamp}-${sanitizedName}.js`;
const migrationsDir = path.join(__dirname, '../src/database/migrations');
const filePath = path.join(migrationsDir, fileName);

// Ensure migrations directory exists
if (!fs.existsSync(migrationsDir)) {
  fs.mkdirSync(migrationsDir, { recursive: true });
}

// Migration template
const template = `'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('table_name', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      // Add your columns here
      // Example:
      // name: {
      //   type: Sequelize.STRING,
      //   allowNull: false
      // },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('table_name');
  }
};
`;

// Write the migration file
fs.writeFileSync(filePath, template);

console.log(`✅ Migration created: ${fileName}`);
console.log(`📁 Location: ${filePath}`);
console.log('\n📝 Next steps:');
console.log('1. Edit the migration file with your SQL changes');
console.log('2. Run migration: npm run migrate:up');
console.log('3. To undo: npm run migrate:down');

// Optionally open the file in editor
if (process.env.EDITOR) {
  try {
    execSync(`${process.env.EDITOR} ${filePath}`, { stdio: 'inherit' });
  } catch (error) {
    // Editor might not be available, that's fine
  }
}