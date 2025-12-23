import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Category } from '../entities/Category.entity';
import { NotFoundError } from '../utils/errors';

export class CategoryRepository {
  private repository: Repository<Category>;

  constructor() {
    this.repository = AppDataSource.getRepository(Category);
  }

  /**
   * Получить все категории
   */
  async findAll(): Promise<Category[]> {
    return await this.repository.find({
      order: { name: 'ASC' },
    });
  }

  /**
   * Получить категорию по ID
   */
  async findById(id: number): Promise<Category> {
    const category = await this.repository.findOne({
      where: { id },
      relations: ['products'],
    });

    if (!category) {
      throw new NotFoundError(`Category with ID ${id} not found`);
    }

    return category;
  }

  /**
   * Получить категорию по имени
   */
  async findByName(name: string): Promise<Category | null> {
    return await this.repository.findOne({
      where: { name },
    });
  }

  /**
   * Создать категорию
   */
  async create(data: Partial<Category>): Promise<Category> {
    const category = this.repository.create(data);
    return await this.repository.save(category);
  }

  /**
   * Обновить категорию
   */
  async update(id: number, data: Partial<Category>): Promise<Category> {
    const category = await this.findById(id);
    Object.assign(category, data);
    return await this.repository.save(category);
  }

  /**
   * Удалить категорию
   */
  async delete(id: number): Promise<void> {
    const category = await this.findById(id);
    await this.repository.remove(category);
  }

  /**
   * Проверить существование категории по ID
   */
  async exists(id: number): Promise<boolean> {
    const count = await this.repository.count({ where: { id } });
    return count > 0;
  }
}




