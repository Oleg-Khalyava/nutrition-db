import { z } from 'zod';

/**
 * Zod схема для создания продукта
 */
export const createProductSchema = z.object({
  body: z.object({
    name: z
      .string()
      .min(1, 'Name is required')
      .max(255, 'Name must be less than 255 characters')
      .trim(),
    description: z
      .string()
      .max(1000, 'Description must be less than 1000 characters')
      .trim()
      .optional()
      .nullable(),
    categoryId: z
      .number({ required_error: 'Category ID is required' })
      .int('Category ID must be an integer')
      .positive('Category ID must be positive'),
    proteins: z
      .number({ required_error: 'Proteins value is required' })
      .nonnegative('Proteins cannot be negative'),
    fats: z
      .number({ required_error: 'Fats value is required' })
      .nonnegative('Fats cannot be negative'),
    carbohydrates: z
      .number({ required_error: 'Carbohydrates value is required' })
      .nonnegative('Carbohydrates cannot be negative'),
    calories: z
      .number({ required_error: 'Calories value is required' })
      .nonnegative('Calories cannot be negative'),
  }),
});

export type CreateProductDto = z.infer<typeof createProductSchema>['body'];




