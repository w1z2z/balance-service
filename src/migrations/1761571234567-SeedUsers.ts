import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedUsers1761571234567 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO users (id, balance) VALUES
      (1, 1200.00),
      (2, 750.25),
      (3, 50.00),
      (4, 3000.75),
      (5, 150.99);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM users WHERE id IN (1,2,3,4,5);
    `);
  }
}