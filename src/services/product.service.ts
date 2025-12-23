import { ProductRepository } from '../repositories/product.repository';
import { CategoryRepository } from '../repositories/category.repository';
import { Product } from '../entities/Product.entity';
import { CreateProductDto } from '../dto/product/create-product.dto';
import { UpdateProductDto } from '../dto/product/update-product.dto';
import { NotFoundError } from '../utils/errors';

export class ProductService {
  private productRepository: ProductRepository;
  private categoryRepository: CategoryRepository;

  constructor() {
    this.productRepository = new ProductRepository();
    this.categoryRepository = new CategoryRepository();
  }

  /**
   * Получить все продукты
   */
  async getAllProducts(): Promise<Product[]> {
    return await this.productRepository.findAll();
  }

  /**
   * Получить продукт по ID
   */
  async getProductById(id: number): Promise<Product> {
    return await this.productRepository.findById(id);
  }

  /**
   * Получить продукты по категории
   */
  async getProductsByCategory(categoryId: number): Promise<Product[]> {
    // Проверяем существование категории
    const categoryExists = await this.categoryRepository.exists(categoryId);
    if (!categoryExists) {
      throw new NotFoundError(`Category with ID ${categoryId} not found`);
    }

    return await this.productRepository.findByCategory(categoryId);
  }

  /**
   * Создать новый продукт
   */
  async createProduct(data: CreateProductDto): Promise<Product> {
    // Проверяем существование категории
    const categoryExists = await this.categoryRepository.exists(data.categoryId);
    if (!categoryExists) {
      throw new NotFoundError(`Category with ID ${data.categoryId} not found`);
    }

    return await this.productRepository.create(data);
  }

  /**
   * Обновить продукт
   */
  async updateProduct(id: number, data: UpdateProductDto): Promise<Product> {
    // Если меняется категория, проверяем ее существование
    if (data.categoryId) {
      const categoryExists = await this.categoryRepository.exists(data.categoryId);
      if (!categoryExists) {
        throw new NotFoundError(`Category with ID ${data.categoryId} not found`);
      }
    }

    return await this.productRepository.update(id, data);
  }

  /**
   * Удалить продукт
   */
  async deleteProduct(id: number): Promise<void> {
    await this.productRepository.delete(id);
  }

  /**
   * Поиск продуктов по имени
   */
  async searchProducts(searchTerm: string): Promise<Product[]> {
    return await this.productRepository.searchByName(searchTerm);
  }
}




