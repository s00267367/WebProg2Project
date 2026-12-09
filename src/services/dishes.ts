import { DishModel, IDish } from '../models/dishes'
import { HydratedDocument, Types } from 'mongoose';
import { ForbiddenError, NotFoundError } from '../utils/app-error';

export class DishService {

  async getDishes(search?:string, menu?:string, special? :boolean): Promise<IDish[]> {
    const filter: Record<string, unknown> = {};

    if (search !== undefined) {
      search = search.trim();
      filter['name'] = { $regex: search, $options: 'i' };
    }

    if (menu !== undefined) {
      filter['availability.menu'] = menu;
    }

    if (special !== undefined) {
      filter['availability.special'] = special;
    }

    return await DishModel.find(filter);
  }

  async getDishById(id: string): Promise<IDish> {
    const dish = await DishModel.findById(id).lean();
    if(!dish) throw new NotFoundError('Dish');
    return dish;
  }

  async getDishesByMenu(menu: string): Promise<IDish[]> {
    const dishes = await DishModel.find({ 'availability.menu': menu }).lean();
    if(!dishes) throw new NotFoundError('Dishes');
    return dishes;
  }

  //Note: validate in middleware
  async getDishesBySpecial(special: string): Promise<IDish[]> {
    if(special !== 'true' && special !== 'false'){
      throw new Error('Invalid special value. Must be "true" or "false".');
    }
    let boolSpecial:boolean;
    if(special === 'true'){
      boolSpecial = true;
    }
    else{
      boolSpecial = false;
    }
    return await DishModel.find({ 'availability.special': boolSpecial }).lean();
  }

  async createDish(dishData: Omit<IDish, 'ownerId'>, userId: string): Promise<HydratedDocument<IDish>> {
    //Omit is used because this is where id is added because we dont want the user to add it as it can be tampered
    //so dish has to be passed without ownerId 
    const dish = new DishModel({
      ...dishData,
      ownerId: new Types.ObjectId(userId),
    });
    return await dish.save();
  }

  async updateDish(id: string, dishData: Partial<IDish>, userId: string): Promise<IDish> {
    const existing = await DishModel.findById(id).lean();
    if (!existing) throw new NotFoundError('Dish');

    if (existing.ownerId.toString() !== userId) {
      throw new ForbiddenError('You do not have permission to update this dish');
    }

    const updated = await DishModel.findByIdAndUpdate(id, dishData, {
      returnDocument: 'after',
    }).lean();

    //! is for guaranteeing that its not null and its checked at the top so it is safe
    return updated!;
  }

  async deleteDish(id: string, userId: string): Promise<IDish> {
    const dish = await DishModel.findById(id);
    if (!dish) throw new NotFoundError('Dish');

    if (dish.ownerId.toString() !== userId) {
      throw new ForbiddenError('You do not have permission to delete this dish');
    }

    await dish.deleteOne();
    //to object needed now because its in a mnogoose wrapper as findById doesnt work with .lean() 
    return dish.toObject();
  }
  
}
