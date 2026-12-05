import { MetaDataReqModel } from 'src/app/utils/models/generic.models';
import {
    IRecipeRes,
    RecipeCreateType,
    RecipeUpdateType,
} from './recipe.interface';

export class RecipeCreateEditModel {
    id?: string;
    title?: string;
    ingredients?: string;
    instructions?: string;
    description?: string;
    image?: string;

    constructor(recipeDTO?: IRecipeRes) {
        this.id = recipeDTO?.id;
        this.title = recipeDTO?.title;
        this.ingredients = recipeDTO?.ingredients;
        this.instructions = recipeDTO?.instructions;
        this.description = recipeDTO?.description;
        this.image = recipeDTO?.image;
    }

    toCreateDTO(): RecipeCreateType {
        return {
            title: this.title!,
            ingredients: this.ingredients!,
            instructions: this.instructions!,
            description: this.description!,
            image: this.image!,
        };
    }

    toUpdateDTO(): RecipeUpdateType {
        return {
            id: this.id!,
            title: this.title!,
            ingredients: this.ingredients!,
            instructions: this.instructions!,
            description: this.description!,
            image: this.image!,
        };
    }
}

export class RecipeQuery extends MetaDataReqModel {
    constructor(
        public search?: string,
        public owner?: string,
        page?: string | number,
        pageSize?: string | number,
        sort?: string,
    ) {
        super(page, pageSize, sort);
    }
}
