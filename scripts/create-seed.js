// scripts/create-seed.js
const fs = require('fs');
const path = require('path');

const seedName = process.argv[2];

if (!seedName) {
  console.error('❌ Please provide a seed name');
  console.log('Usage: npm run seed:create <seed-name>');
  process.exit(1);
}

const sanitizedName = seedName.toLowerCase().replace(/[^a-z0-9]/g, '-');
const timestamp = Date.now();
const fileName = `${timestamp}-${sanitizedName}.js`;
const seedersDir = path.join(__dirname, '../src/database/seeders');
const filePath = path.join(seedersDir, fileName);

// Ensure seeders directory exists
if (!fs.existsSync(seedersDir)) {
  fs.mkdirSync(seedersDir, { recursive: true });
}

const template = `'use strict';

/** @type {import('sequelize-cli').Seeder} */
module.exports = {
  async up (queryInterface, Sequelize) {
    /**
     * Add seed data here.
     *
     * Example:
     * await queryInterface.bulkInsert('Users', [{
     *   name: 'John Doe',
     *   email: 'john@example.com',
     *   created_at: new Date(),
     *   updated_at: new Date()
     * }], {});
     */
  },

  async down (queryInterface, Sequelize) {
    /**
     * Remove seed data here.
     *
     * Example:
     * await queryInterface.bulkDelete('Users', null, {});
     */
  }
};
`;

fs.writeFileSync(filePath, template);
console.log(`✅ Seed created: ${fileName}`);
console.log(`📁 Location: ${filePath}`);