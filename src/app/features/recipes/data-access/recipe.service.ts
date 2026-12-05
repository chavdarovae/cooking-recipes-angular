import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { IRecipeRes } from '../utils/recipe.interface';
import { IGenericListRes } from 'src/app/utils';
import { RecipeQuery, RecipeCreateEditModel } from '../utils/recipe.models';
import { PaginationService } from 'src/app/data-access';

@Injectable({
    providedIn: 'root',
})
export class RecipeService {
    // constants
    private readonly RECIPE_API_URL = environment.backendUrl + '/api/recipes';

    // services
    private http = inject(HttpClient);
    private paginationService = inject(PaginationService);

    getAll(query: RecipeQuery): Observable<IGenericListRes<IRecipeRes>> {
        const params =
            this.paginationService.transformQueryIntoParams<RecipeQuery>(query);

        return this.http.get<IGenericListRes<IRecipeRes>>(this.RECIPE_API_URL, {
            params,
        });
    }

    getByid(id: String): Observable<IRecipeRes> {
        return this.http.get<IRecipeRes>(`${this.RECIPE_API_URL}/${id}`);
    }

    create(recipe: RecipeCreateEditModel): Observable<IRecipeRes> {
        return this.http.post<IRecipeRes>(
            this.RECIPE_API_URL,
            recipe.toCreateDTO(),
        );
    }

    update(recipe: RecipeCreateEditModel) {
        return this.http.put<IRecipeRes>(
            `${this.RECIPE_API_URL}/${recipe.id}`,
            recipe.toUpdateDTO(),
        );
    }

    recommend(id?: string) {
        return this.http.get<IRecipeRes>(
            `${this.RECIPE_API_URL}/${id}/recommend`,
        );
    }

    delete(id?: string) {
        return this.http.delete<any>(`${this.RECIPE_API_URL}/${id}`);
    }
}
