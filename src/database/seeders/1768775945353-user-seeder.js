'use strict';

// Import bcrypt for password hashing
const bcrypt = require('bcrypt');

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

    // Has password
    const saltOrRounds = 10;
    const hashedPassword = await bcrypt.hash('changeme123', saltOrRounds);

    await queryInterface.bulkInsert('users', [
      {
        first_name: "Admin",
        last_name: "User",
        email: "admin@admin.com",
        password: hashedPassword
      }
    ]);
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
