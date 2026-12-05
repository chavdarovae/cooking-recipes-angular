import { AsyncPipe } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    input,
    OnInit,
    signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ModalComponent } from 'src/app/ui';
import { AlertService, PaginationService } from 'src/app/data-access';
import { AuthService } from 'src/app/data-access/services/auth.service';
import {
    catchError,
    EMPTY,
    exhaustMap,
    filter,
    Observable,
    of,
    Subject,
    switchMap,
    tap,
} from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { RecipeService } from '../../data-access/recipe.service';
import { IRecipeRes } from '../../utils/recipe.interface';
import { RecipeQuery } from '../../utils/recipe.models';
import { toObservable } from '@angular/core/rxjs-interop';

type UserInteractionType = 'deleteDialog' | 'delete' | 'recommend';

@Component({
    selector: 'rcp-recipe-detail',
    templateUrl: './recipe-detail.component.html',
    styleUrl: './recipe-detail.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
    imports: [RouterLink, ModalComponent, AsyncPipe],
})
export class RecipeDetailComponent implements OnInit {
    // services
    private recipeService = inject(RecipeService);
    private alertService = inject(AlertService);
    private router = inject(Router);
    protected authService = inject(AuthService);
    protected paginationService = inject(PaginationService<RecipeQuery>);

    // implicit input from routing
    readonly id = input<string>();
    protected readonly currRecipe = signal<IRecipeRes | undefined>(undefined);
    protected readonly showModal = signal<boolean>(false);

    // computed
    protected currRecipe$: Observable<IRecipeRes> = toObservable(this.id).pipe(
        filter((id): id is string => Boolean(id)),
        switchMap((id: string) =>
            this.recipeService
                .getByid(id)
                .pipe(tap((recipe: IRecipeRes) => this.currRecipe.set(recipe))),
        ),
    );
    protected alreadyRecommended = computed<boolean>(() => {
        const currUserId = this.authService.currUserSig()?.id;
        const recommendList = this.currRecipe()?.recommendList;

        if (!recommendList || !currUserId) {
            return false;
        }
        return recommendList.includes(currUserId);
    });

    // user interaction
    readonly userIteractionSubj: Subject<UserInteractionType> = new Subject();
    protected userIteraction$!: Observable<IRecipeRes | string>;
    protected currInteraction!: UserInteractionType;

    ngOnInit(): void {
        this.userIteraction$ = this.getUserInteractionStream();
    }

    protected onModalClosed(confirmation: boolean) {
        if (confirmation) {
            this.userIteractionSubj.next('delete');
        }
        this.showModal.set(false);
    }

    protected isAlreadyRecommendedByCurrUser(recipe: IRecipeRes): boolean {
        const currUserId = this.authService.currUserSig()?.id;

        if (!recipe?.recommendList || !currUserId) {
            return false;
        }

        return recipe.recommendList?.includes(currUserId);
    }

    private getUserInteractionStream(): Observable<IRecipeRes | string> {
        return this.userIteractionSubj.asObservable().pipe(
            exhaustMap((action) => {
                this.currInteraction = action;
                const request$ = this.getObservableByInteraction(action);
                return request$.pipe(
                    tap(() => {
                        if (!['deleteDialog'].includes(this.currInteraction)) {
                            this.alertService.showAlert({
                                alert: `The recipe was successfully ${this.currInteraction}d!`,
                                type: 'success',
                            });
                        }
                    }),
                    catchError((err: HttpErrorResponse) => {
                        console.error('Recipe operation failed:', err);
                        this.alertService.showAlert({
                            alert: `Something went wrong!. The recipe could not be ${this.currInteraction}d!`,
                            type: 'danger',
                        });
                        return EMPTY;
                    }),
                );
            }),
        );
    }

    private getObservableByInteraction(
        action: UserInteractionType,
    ): Observable<IRecipeRes | string> {
        switch (action) {
            case 'deleteDialog':
                return of('deleteDialog').pipe(
                    tap(() => this.showModal.set(true)),
                );
            case 'delete':
                return this.recipeService
                    .delete(this.id())
                    .pipe(tap(() => this.router.navigateByUrl('/recipes')));
            case 'recommend':
                return this.recipeService
                    .recommend(this.id())
                    .pipe(
                        tap((recipe: IRecipeRes) =>
                            this.currRecipe.set(recipe),
                        ),
                    );
        }
    }
}
