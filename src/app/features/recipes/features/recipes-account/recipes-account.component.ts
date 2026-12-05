import {
    Component,
    computed,
    inject,
    OnInit,
    signal,
    Signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from 'src/app/data-access';
import { IGenericListRes, UserRolesEnum } from 'src/app/utils';
import { RecipeService } from '../../data-access/recipe.service';
import { IRecipeRes } from '../../utils/recipe.interface';
import { RecipeQuery } from '../../utils/recipe.models';
import { FormsModule } from '@angular/forms';
import { InputFieldComponent, InputSelectComponent } from 'src/app/ui';
import { UserCreateEditModle } from 'src/app/features/users/utils/user.models';
import { tap } from 'rxjs';
import { toObservable } from '@angular/core/rxjs-interop';
import { AsyncPipe } from '@angular/common';

type ViewModeType = 'edit' | 'read';

@Component({
    selector: 'rcp-recipes-account',
    standalone: true,

    templateUrl: './recipes-account.component.html',
    styleUrl: './recipes-account.component.scss',
    imports: [
        RouterLink,
        FormsModule,
        InputFieldComponent,
        InputSelectComponent,
        AsyncPipe,
    ],
})
export class RecipesAccountComponent {
    // services
    private recipeService = inject(RecipeService);
    protected authService = inject(AuthService);

    // component state
    protected readonly user = new UserCreateEditModle(
        this.authService.currUserSig()!,
    );
    protected readonly ownRecipesRes$ = this.recipeService.getAll(
        new RecipeQuery(undefined, this.authService.currUserSig()?.id),
    );
    protected currMode = signal<ViewModeType>('read');

    // computed
    protected isEditMode = computed(() => this.currMode() === 'edit');

    // auxiliary constant
    protected readonly userRolesEnum = UserRolesEnum;

    constructor() {}

    protected updateOwnAccount() {
        this.authService
            .updateOwnAccount(this.user)
            .pipe(tap(() => this.currMode.set('read')))
            .subscribe();
    }

    protected setCurrViewMode(mode: ViewModeType) {
        this.currMode.set(mode);
    }
}
