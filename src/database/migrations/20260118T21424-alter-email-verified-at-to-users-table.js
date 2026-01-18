'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add new column in users table after email column
    await queryInterface.addColumn('users', 'email_verified_at', {
      type: Sequelize.DATE,
      allowNull: true,
      after: 'email' // Positioning the new column after 'email'
    });
  },

  async down(queryInterface, Sequelize) {
    // Drop column
    await queryInterface.removeColumn('users', 'email_verified_at');
  }
};
