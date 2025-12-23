import { z } from 'zod';

/**
 * Zod схема для обновления категории
 */
export const updateCategorySchema = z.object({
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
  }),
});

export type UpdateCategoryDto = z.infer<typeof updateCategorySchema>['body'];




