import { z } from 'zod';

/**
 * Zod схема для создания категории
 */
export const createCategorySchema = z.object({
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
  }),
});

export type CreateCategoryDto = z.infer<typeof createCategorySchema>['body'];




