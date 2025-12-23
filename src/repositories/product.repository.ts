import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Product } from '../entities/Product.entity';
import { NotFoundError } from '../utils/errors';

export class ProductRepository {
  private repository: Repository<Product>;

  constructor() {
    this.repository = AppDataSource.getRepository(Product);
  }

  /**
   * Получить все продукты
   */
  async findAll(): Promise<Product[]> {
    return await this.repository.find({
      relations: ['category'],
      order: { name: 'ASC' },
    });
  }

  /**
   * Получить продукт по ID
   */
  async findById(id: number): Promise<Product> {
    const product = await this.repository.findOne({
      where: { id },
      relations: ['category'],
    });

    if (!product) {
      throw new NotFoundError(`Product with ID ${id} not found`);
    }

    return product;
  }

  /**
   * Получить продукты по категории
   */
  async findByCategory(categoryId: number): Promise<Product[]> {
    return await this.repository.find({
      where: { categoryId },
      relations: ['category'],
      order: { name: 'ASC' },
    });
  }

  /**
   * Создать продукт
   */
  async create(data: Partial<Product>): Promise<Product> {
    const product = this.repository.create(data);
    return await this.repository.save(product);
  }

  /**
   * Обновить продукт
   */
  async update(id: number, data: Partial<Product>): Promise<Product> {
    const product = await this.findById(id);
    Object.assign(product, data);
    return await this.repository.save(product);
  }

  /**
   * Удалить продукт
   */
  async delete(id: number): Promise<void> {
    const product = await this.findById(id);
    await this.repository.remove(product);
  }

  /**
   * Поиск продуктов по имени
   */
  async searchByName(searchTerm: string): Promise<Product[]> {
    return await this.repository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .where('product.name LIKE :searchTerm', { searchTerm: `%${searchTerm}%` })
      .orderBy('product.name', 'ASC')
      .getMany();
  }
}




