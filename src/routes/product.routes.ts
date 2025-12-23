import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { createProductSchema } from '../dto/product/create-product.dto';
import { updateProductSchema } from '../dto/product/update-product.dto';

const router = Router();
const productController = new ProductController();

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Получить все продукты
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: integer
 *         description: Фильтр по категории
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Поиск по имени продукта
 *     responses:
 *       200:
 *         description: Список продуктов
 */
router.get('/', productController.getAllProducts);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Получить продукт по ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Продукт найден
 *       404:
 *         description: Продукт не найден
 */
router.get('/:id', productController.getProductById);

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Создать продукт
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               categoryId:
 *                 type: integer
 *               proteins:
 *                 type: number
 *               fats:
 *                 type: number
 *               carbohydrates:
 *                 type: number
 *               calories:
 *                 type: number
 *     responses:
 *       201:
 *         description: Продукт создан
 *       401:
 *         description: Не авторизован
 */
router.post('/', authMiddleware, validate(createProductSchema), productController.createProduct);

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: Обновить продукт
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               categoryId:
 *                 type: integer
 *               proteins:
 *                 type: number
 *               fats:
 *                 type: number
 *               carbohydrates:
 *                 type: number
 *               calories:
 *                 type: number
 *     responses:
 *       200:
 *         description: Продукт обновлен
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Продукт не найден
 */
router.put('/:id', authMiddleware, validate(updateProductSchema), productController.updateProduct);

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Удалить продукт
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Продукт удален
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Продукт не найден
 */
router.delete('/:id', authMiddleware, productController.deleteProduct);

export default router;




