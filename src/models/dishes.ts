import { Schema, Types, model } from 'mongoose';
import {z} from 'zod';

interface IIngredient {
  name: string;
  quantity: string;
}

interface IAllergen {
  name: string;
  ingredients: string[];
}

interface IAvailability {
  menu: string;
  special: boolean;
}

export interface IDish {
  ownerId: Types.ObjectId;
  name: string;
  price: number;
  ingredients: IIngredient[];
  allergens: IAllergen[];
  availability: IAvailability;
}

export const dishQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),
    menu: z.enum(['lunch', 'breakfast', 'dinner', 'dessert']).optional(),
    special: z.enum(['true', 'false']).optional()
  })
})

export const dishParamsSchema = z.object({
  params: z.object({
    id: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId')
  })
});

/**
 * @openapi
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *   schemas:
 *     CreateDishInput:
 *       type: object
 *       required:
 *         - name
 *         - price
 *         - ingredients
 *         - availability
 *       properties:
 *         name:
 *           type: string
 *           example: Chicken Curry
 *         price:
 *           type: number
 *           example: 14.5
 *         ingredients:
 *           type: array
 *           items:
 *             type: object
 *             required:
 *               - name
 *               - quantity
 *             properties:
 *               name:
 *                 type: string
 *               quantity:
 *                 type: string
 *           example:
 *             - name: Chicken
 *               quantity: 200g
 *             - name: Cream
 *               quantity: 100ml
 *             - name: Rice
 *               quantity: 150g
 *         allergens:
 *           type: array
 *           items:
 *             type: object
 *             required:
 *               - name
 *               - ingredients
 *             properties:
 *               name:
 *                 type: string
 *               ingredients:
 *                 type: array
 *                 items:
 *                   type: string
 *           example:
 *             - name: Dairy
 *               ingredients:
 *                 - Cream
 *         availability:
 *           type: object
 *           required:
 *             - menu
 *             - special
 *           properties:
 *             menu:
 *               type: string
 *               enum: [breakfast, lunch, dinner, dessert]
 *               example: dinner
 *             special:
 *               type: boolean
 *               example: false
 */
export const createDishZSchema= z.object({
  body: z.object({
    name: z.string().trim().min(2),
    price: z.number().min(0),
    ingredients: z.array(z.object({
      name: z.string().trim().min(1),
      quantity: z.string().trim().min(2)
    })).min(1),
    allergens: z.array(z.object({
      name: z.string().trim().min(1),
      ingredients: z.array(z.string().trim().min(1))
      })).optional(),
    availability: z.object({
      menu: z.enum(['breakfast', 'lunch', 'dinner', 'dessert']),
      special: z.boolean()
    })  
  }),
});

/**
 * @openapi
 * components:
 *   schemas:
 *     UpdateDishInput:
 *       type: object
 *       required:
 *         - name
 *         - price
 *         - ingredients
 *         - availability
 *       properties:
 *         name:
 *           type: string
 *           example: Chicken Curry
 *         price:
 *           type: number
 *           example: 14.5
 *         ingredients:
 *           type: array
 *           minItems: 1
 *           items:
 *             type: object
 *             required:
 *               - name
 *               - quantity
 *             properties:
 *               name:
 *                 type: string
 *               quantity:
 *                 type: string
 *           example:
 *             - name: Chicken
 *               quantity: 200g
 *             - name: Cream
 *               quantity: 100ml
 *             - name: Rice
 *               quantity: 150g
 *         allergens:
 *           type: array
 *           items:
 *             type: object
 *             required:
 *               - name
 *               - ingredients
 *             properties:
 *               name:
 *                 type: string
 *               ingredients:
 *                 type: array
 *                 items:
 *                   type: string
 *           example:
 *             - name: Dairy
 *               ingredients:
 *                 - Cream
 *         availability:
 *           type: object
 *           required:
 *             - menu
 *             - special
 *           properties:
 *             menu:
 *               type: string
 *               enum: [breakfast, lunch, dinner, dessert]
 *               example: dinner
 *             special:
 *               type: boolean
 *               example: false
 */
export const updateDishZSchema= z.object({
  body: z.object({
    name: z.string().trim().min(2),
    price: z.number().min(0),
    ingredients: z.array(z.object({
      name: z.string().trim().min(1),
      quantity: z.string().trim().min(2)
    })).min(1),
    allergens: z.array(z.object({
      name: z.string().trim().min(1),
      ingredients: z.array(z.string().trim().min(1))
      })).optional(),
    availability: z.object({
      menu: z.enum(['breakfast', 'lunch', 'dinner', 'dessert']),
      special: z.boolean()
    })  
  }),
});

const dishSchema = new Schema<IDish>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    ingredients: [{ type: Object, required: true }],
    allergens: [{ type: Object, required: true }],
    availability: { type: Object, required: true }
  },
  { timestamps: true }
);

export const DishModel = model<IDish>('Dish', dishSchema);
