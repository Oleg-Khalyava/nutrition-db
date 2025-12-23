import { Request, Response, NextFunction } from 'express';
import { ProductService } from '../services/product.service';
import { successResponse } from '../utils/response';
import { CreateProductDto } from '../dto/product/create-product.dto';
import { UpdateProductDto } from '../dto/product/update-product.dto';

export class ProductController {
  private productService: ProductService;

  constructor() {
    this.productService = new ProductService();
  }

  /**
   * GET /api/products
   * Получить все продукты или по категории (публичный endpoint)
   */
  getAllProducts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { categoryId, search } = req.query;

      let products;

      if (categoryId) {
        // Фильтрация по категории
        products = await this.productService.getProductsByCategory(Number(categoryId));
      } else if (search) {
        // Поиск по имени
        products = await this.productService.searchProducts(String(search));
      } else {
        // Все продукты
        products = await this.productService.getAllProducts();
      }

      res.json(successResponse(products, 'Products retrieved successfully'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/products/:id
   * Получить продукт по ID (публичный endpoint)
   */
  getProductById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      const product = await this.productService.getProductById(id);
      res.json(successResponse(product, 'Product retrieved successfully'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/products
   * Создать продукт (требует авторизацию)
   */
  createProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data: CreateProductDto = req.body;
      const product = await this.productService.createProduct(data);
      res.status(201).json(successResponse(product, 'Product created successfully'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * PUT /api/products/:id
   * Обновить продукт (требует авторизацию)
   */
  updateProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      const data: UpdateProductDto = req.body;
      const product = await this.productService.updateProduct(id, data);
      res.json(successResponse(product, 'Product updated successfully'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * DELETE /api/products/:id
   * Удалить продукт (требует авторизацию)
   */
  deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      await this.productService.deleteProduct(id);
      res.json(successResponse(null, 'Product deleted successfully'));
    } catch (error) {
      next(error);
    }
  };
}




