import { Request, Response, NextFunction } from 'express';
import { CategoryService } from '../services/category.service';
import { successResponse } from '../utils/response';
import { CreateCategoryDto } from '../dto/category/create-category.dto';
import { UpdateCategoryDto } from '../dto/category/update-category.dto';

export class CategoryController {
  private categoryService: CategoryService;

  constructor() {
    this.categoryService = new CategoryService();
  }

  /**
   * GET /api/categories
   * Получить все категории (публичный endpoint)
   */
  getAllCategories = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const categories = await this.categoryService.getAllCategories();
      res.json(successResponse(categories, 'Categories retrieved successfully'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/categories/:id
   * Получить категорию по ID (публичный endpoint)
   */
  getCategoryById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      const category = await this.categoryService.getCategoryById(id);
      res.json(successResponse(category, 'Category retrieved successfully'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/categories
   * Создать категорию (требует авторизацию)
   */
  createCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data: CreateCategoryDto = req.body;
      const category = await this.categoryService.createCategory(data);
      res.status(201).json(successResponse(category, 'Category created successfully'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * PUT /api/categories/:id
   * Обновить категорию (требует авторизацию)
   */
  updateCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      const data: UpdateCategoryDto = req.body;
      const category = await this.categoryService.updateCategory(id, data);
      res.json(successResponse(category, 'Category updated successfully'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * DELETE /api/categories/:id
   * Удалить категорию (требует авторизацию)
   */
  deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      await this.categoryService.deleteCategory(id);
      res.json(successResponse(null, 'Category deleted successfully'));
    } catch (error) {
      next(error);
    }
  };
}

