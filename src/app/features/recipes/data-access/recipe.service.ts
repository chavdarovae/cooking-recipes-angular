import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, Observable, shareReplay, Subject, switchMap } from 'rxjs';
import { environment } from 'src/environments/environment';
import { IRecipeRes } from '../utils/recipe.interface';
import { IGenericListRes, IMetaDataListRes } from 'src/app/utils';
import {
    RecipeCreateItem,
    RecipeUpdateItem,
    RecipeQuery,
} from '../utils/recipe.models';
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

    // service state selected recipe
    private selectedRecipeSubj: Subject<string> = new Subject();
    private selectedRecipe$: Observable<IRecipeRes> = this.selectedRecipeSubj
        .asObservable()
        .pipe(
            filter((id: string) => !!id),
            switchMap((id: string) =>
                this.http.get<IRecipeRes>(`${this.RECIPE_API_URL}/${id}`),
            ),
        );
    selectedRecipeSig = toSignal(this.selectedRecipe$, { initialValue: null });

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

    selectRecipe(id: string) {
        this.selectedRecipeSubj.next(id);
    }

    create(newRecipe: RecipeCreateItem): Observable<IRecipeRes> {
        return this.http.post<IRecipeRes>(this.RECIPE_API_URL, newRecipe);
    }

    update(id: string, updatedRecipe: RecipeUpdateItem) {
        return this.http.put<IRecipeRes>(
            `${this.RECIPE_API_URL}/${id}`,
            updatedRecipe,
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
