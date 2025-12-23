import { z } from 'zod';

/**
 * Zod схема для обновления продукта
 */
export const updateProductSchema = z.object({
  body: z.object({
    name: z
      .string()
      .min(1, 'Name cannot be empty')
      .max(255, 'Name must be less than 255 characters')
      .trim()
      .optional(),
    description: z
      .string()
      .max(1000, 'Description must be less than 1000 characters')
      .trim()
      .optional()
      .nullable(),
    categoryId: z
      .number()
      .int('Category ID must be an integer')
      .positive('Category ID must be positive')
      .optional(),
    proteins: z
      .number()
      .nonnegative('Proteins cannot be negative')
      .optional(),
    fats: z
      .number()
      .nonnegative('Fats cannot be negative')
      .optional(),
    carbohydrates: z
      .number()
      .nonnegative('Carbohydrates cannot be negative')
      .optional(),
    calories: z
      .number()
      .nonnegative('Calories cannot be negative')
      .optional(),
  }),
});

export type UpdateProductDto = z.infer<typeof updateProductSchema>['body'];




