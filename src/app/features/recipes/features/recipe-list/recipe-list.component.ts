import { AuthService } from 'src/app/data-access';
import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
} from '@angular/core';
import { InputFieldComponent, PaginationComponent } from 'src/app/ui';
import { NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RecipeService } from '../../data-access/recipe.service';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RecipeQuery } from '../../utils/recipe.models';
import { RecipeCardComponent } from '../../ui/recipe-card/recipe-card.component';
import { switchMap } from 'rxjs';
import { AsyncPipe } from '@angular/common';

@Component({
    selector: 'rcp-recipe-list',
    templateUrl: './recipe-list.component.html',
    styleUrl: './recipe-list.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
    imports: [
        RecipeCardComponent,
        InputFieldComponent,
        PaginationComponent,
        RouterLink,
        AsyncPipe,
    ],
    providers: [NgForm, AsyncPipe],
})
export class RecipeListComponent {
    // services
    protected authService = inject(AuthService);
    private recipeService = inject(RecipeService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);

    // input from url
    protected readonly queryParams = toSignal(this.route.queryParamMap);

    // computed params
    protected readonly query = computed(() => {
        const qp = this.queryParams();
        return new RecipeQuery(
            qp?.get('search') ?? undefined,
            qp?.get('owner') ?? undefined,
            qp?.get('page') ?? undefined,
            qp?.get('pageSize') ?? undefined,
            qp?.get('sort') ?? undefined,
        );
    });

    // state
    protected readonly recipesRes$ = toObservable(this.query).pipe(
        switchMap((query: RecipeQuery) => this.recipeService.getAll(query)),
    );

    constructor() {}

    protected onSearchStringChange(search: string) {
        this.router.navigate([], {
            queryParams: { search, page: 1 },
            queryParamsHandling: 'merge', // keeps existing params
        });
    }

    protected onPagingChange(paging: { page: number; pageSize: number }) {
        this.router.navigate([], {
            queryParams: paging,
            queryParamsHandling: 'merge', // keeps existing params
        });
    }
}
