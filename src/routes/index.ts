import { Router } from 'express';
import categoryRoutes from './category.routes';
import productRoutes from './product.routes';

const router = Router();

// Подключение роутов
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);

export default router;




