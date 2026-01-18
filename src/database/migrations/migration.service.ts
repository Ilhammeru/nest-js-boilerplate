// src/database/migration.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { Umzug, SequelizeStorage } from 'umzug';
import * as path from 'path';

@Injectable()
export class MigrationService {
  private readonly logger = new Logger(MigrationService.name);
  private umzug: Umzug;

  constructor(private sequelize: Sequelize) {
    this.initializeUmzug();
  }

  private initializeUmzug() {
    this.umzug = new Umzug({
      migrations: {
        glob: path.join(__dirname, 'migrations/*.js'),
      },
      context: this.sequelize.getQueryInterface(),
      storage: new SequelizeStorage({ sequelize: this.sequelize }),
      logger: {
        info: (msg) => this.logger.log(msg),
        warn: (msg) => this.logger.warn(msg),
        error: (msg) => this.logger.error(msg),
        debug: (msg) => this.logger.debug(msg),
      },
    });

    // Listen to events
    this.umzug.on('migrating', ({ name }) => {
      this.logger.log(`Migrating: ${name}`);
    });

    this.umzug.on('migrated', ({ name }) => {
      this.logger.log(`Migrated: ${name}`);
    });

    this.umzug.on('reverting', ({ name }) => {
      this.logger.log(`Reverting: ${name}`);
    });

    this.umzug.on('reverted', ({ name }) => {
      this.logger.log(`Reverted: ${name}`);
    });
  }

  async runMigrations() {
    try {
      this.logger.log('Starting migrations...');
      await this.umzug.up();
      this.logger.log('All migrations completed successfully');
    } catch (error) {
      this.logger.error(`Migration failed: ${error.message}`, error.stack);
      throw error;
    }
  }

  async revertLastMigration() {
    try {
      this.logger.log('Reverting last migration...');
      await this.umzug.down();
      this.logger.log('Migration reverted successfully');
    } catch (error) {
      this.logger.error(`Revert failed: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getStatus() {
    const executed = await this.umzug.executed();
    const pending = await this.umzug.pending();

    return {
      executed: executed.map(m => m.name),
      pending: pending.map(m => m.name),
      totalExecuted: executed.length,
      totalPending: pending.length,
    };
  }

  async createMigration(name: string): Promise<string> {
    const fs = require('fs');
    const timestamp = new Date()
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\..+/, '')
      .slice(0, 14);
    
    const fileName = `${timestamp}-${name.replace(/[^a-zA-Z0-9]/g, '-')}.js`;
    const filePath = path.join(__dirname, 'migrations', fileName);

    const template = `'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add migration logic here
  },

  async down(queryInterface, Sequelize) {
    // Add revert logic here
  }
};
`;

    if (!fs.existsSync(path.dirname(filePath))) {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
    }

    fs.writeFileSync(filePath, template);
    this.logger.log(`Migration created: ${fileName}`);
    
    return filePath;
  }
}