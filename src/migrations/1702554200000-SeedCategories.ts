import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedCategories1702554200000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO categories (name, description) VALUES
        ('Фрукты', 'Свежие и сушеные фрукты'),
        ('Овощи', 'Свежие овощи и зелень'),
        ('Мясо', 'Мясные продукты'),
        ('Рыба', 'Рыба и морепродукты'),
        ('Молочные продукты', 'Молоко, сыр, йогурт и другие молочные изделия'),
        ('Крупы и злаки', 'Рис, гречка, овсянка и другие крупы'),
        ('Хлеб и выпечка', 'Хлебобулочные изделия'),
        ('Напитки', 'Безалкогольные напитки'),
        ('Сладости', 'Конфеты, шоколад, десерты'),
        ('Орехи и семена', 'Орехи, семечки и ореховые пасты')
      ON DUPLICATE KEY UPDATE description = VALUES(description)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM categories WHERE name IN (
        'Фрукты', 'Овощи', 'Мясо', 'Рыба', 'Молочные продукты',
        'Крупы и злаки', 'Хлеб и выпечка', 'Напитки', 'Сладости', 'Орехи и семена'
      )
    `);
  }
}




