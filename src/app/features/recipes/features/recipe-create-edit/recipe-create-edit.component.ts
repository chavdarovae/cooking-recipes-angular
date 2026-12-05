import { CommonModule } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    input,
    OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { InputFieldComponent, InputTextareaComponent } from 'src/app/ui';
import { AlertService, PaginationService } from 'src/app/data-access';
import { catchError, EMPTY, exhaustMap, Observable, Subject, tap } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { RecipeService } from '../../data-access/recipe.service';
import { RecipeCreateEditModel } from '../../utils/recipe.models';
import { IRecipeRes } from '../../utils/recipe.interface';

type RecipeUserInteractionType = 'create' | 'update';

@Component({
    selector: 'rcp-recipe-create-edit',
    templateUrl: './recipe-create-edit.component.html',
    styleUrl: './recipe-create-edit.component.scss',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        InputFieldComponent,
        InputTextareaComponent,
    ],
})
export class RecipeCreateEditComponent implements OnInit {
    // services
    private recipeService = inject(RecipeService);
    private alertService = inject(AlertService);
    private router = inject(Router);
    protected paginationService = inject(PaginationService);

    // input from url
    readonly id = input<string>();

    // computed
    protected readonly currMode = computed<RecipeUserInteractionType>(() => {
        return this.id() && this.id() === 'add-new-entity'
            ? 'create'
            : 'update';
    });
    protected readonly isCreateMode = computed(() => {
        return this.currMode() === 'create';
    });
    protected readonly isUpdateMode = computed(() => {
        return this.currMode() === 'update';
    });

    // main entity
    protected recipe!: RecipeCreateEditModel;
    private currInteraction!: RecipeUserInteractionType;

    // user interaction stream
    protected userIteractionSubj: Subject<RecipeUserInteractionType> =
        new Subject();
    protected userIteraction$!: Observable<IRecipeRes>;

    ngOnInit(): void {
        this.recipe = new RecipeCreateEditModel(history.state?.['recipe']);
        this.userIteraction$ = this.getUserInteractionStream();
    }

    private getUserInteractionStream(): Observable<IRecipeRes> {
        return this.userIteractionSubj.asObservable().pipe(
            exhaustMap((action: RecipeUserInteractionType) => {
                this.currInteraction = action;
                const request$ = this.getObservableByInteraction(action);
                return request$.pipe(
                    tap(() => {
                        this.router.navigate(['/recipes'], {
                            queryParams:
                                this.paginationService.prevReqMetaData(),
                            queryParamsHandling: 'merge',
                        });
                        this.alertService.showAlert({
                            alert: `The recipe was successfully ${this.currInteraction}d!`,
                            type: 'success',
                        });
                    }),
                    catchError((err: HttpErrorResponse) => {
                        console.error('Recipe operation failed:', err);
                        this.alertService.showAlert({
                            alert: `Something went wrong! The recipe cound not be ${this.currInteraction}d!`,
                            type: 'danger',
                        });
                        return EMPTY;
                    }),
                );
            }),
        );
    }

    private getObservableByInteraction(
        action: RecipeUserInteractionType,
    ): Observable<IRecipeRes> {
        switch (action) {
            case 'create':
                return this.recipeService.create(this.recipe);
            case 'update':
                return this.recipeService.update(this.recipe);
        }
    }
}
