import { CategoryRepository } from '../repositories/category.repository';
import { Category } from '../entities/Category.entity';
import { CreateCategoryDto } from '../dto/category/create-category.dto';
import { UpdateCategoryDto } from '../dto/category/update-category.dto';
import { ConflictError } from '../utils/errors';

export class CategoryService {
  private categoryRepository: CategoryRepository;

  constructor() {
    this.categoryRepository = new CategoryRepository();
  }

  /**
   * Получить все категории
   */
  async getAllCategories(): Promise<Category[]> {
    return await this.categoryRepository.findAll();
  }

  /**
   * Получить категорию по ID
   */
  async getCategoryById(id: number): Promise<Category> {
    return await this.categoryRepository.findById(id);
  }

  /**
   * Создать новую категорию
   */
  async createCategory(data: CreateCategoryDto): Promise<Category> {
    // Проверка на уникальность имени
    const existingCategory = await this.categoryRepository.findByName(data.name);
    if (existingCategory) {
      throw new ConflictError(`Category with name "${data.name}" already exists`);
    }

    return await this.categoryRepository.create(data);
  }

  /**
   * Обновить категорию
   */
  async updateCategory(id: number, data: UpdateCategoryDto): Promise<Category> {
    // Если меняется имя, проверяем уникальность
    if (data.name) {
      const existingCategory = await this.categoryRepository.findByName(data.name);
      if (existingCategory && existingCategory.id !== id) {
        throw new ConflictError(`Category with name "${data.name}" already exists`);
      }
    }

    return await this.categoryRepository.update(id, data);
  }

  /**
   * Удалить категорию
   */
  async deleteCategory(id: number): Promise<void> {
    await this.categoryRepository.delete(id);
  }
}




