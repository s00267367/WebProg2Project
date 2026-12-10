import { Router } from 'express';
import { DishController } from '../controllers/dishes';
import { validate } from '../middleware/validate.middleware';
import { createDishZSchema, dishParamsSchema, dishQuerySchema, updateDishZSchema } from '../models/dishes';
import { authenticateJWT } from '../middleware/auth.middleware';


const router = Router();
const dishController = new DishController();

router.get('/', validate(dishQuerySchema), dishController.getDishes);
router.get('/:id', validate(dishParamsSchema), dishController.getDishById);
router.post('/', authenticateJWT, validate(createDishZSchema), dishController.createDish);
router.put('/:id', authenticateJWT, validate(updateDishZSchema), validate(dishParamsSchema), dishController.updateDish);
router.delete('/:id', authenticateJWT, validate(dishParamsSchema), dishController.deleteDish);

export default router;
