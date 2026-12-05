import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
    InputFieldComponent,
    InputSelectComponent,
    PaginationComponent,
} from 'src/app/ui';
import { NgForm } from '@angular/forms';
import { UserRolesEnum } from 'src/app/utils';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { UserCradComponent } from '../../ui/user-card/user-card.component';
import { UserQuery } from '../../utils/user.models';
import { UserService } from '../../data-access/user.service';
import { switchMap, tap } from 'rxjs';
import { AsyncPipe } from '@angular/common';

@Component({
    selector: 'rcp-user-list',
    standalone: true,
    templateUrl: './user-list.component.html',
    styleUrl: './user-list.component.scss',
    imports: [
        RouterLink,
        InputFieldComponent,
        InputSelectComponent,
        PaginationComponent,
        UserCradComponent,
        AsyncPipe,
    ],
    providers: [NgForm],
})
export class UserListComponent {
    // services
    private userService = inject(UserService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);

    // url input
    private queryParam = toSignal(this.route.queryParamMap);

    // computed
    protected query = computed(() => {
        const qp = this.queryParam();
        return new UserQuery(
            qp?.get('search') ?? undefined,
            qp?.get('role') ?? undefined,
            qp?.get('page') ?? undefined,
            qp?.get('pageSize') ?? undefined,
            qp?.get('sort') ?? undefined,
        );
    });

    // main entity
    protected accountRes$ = toObservable(this.query).pipe(
        tap((query: UserQuery) => console.log(query)),
        switchMap((query: UserQuery) => this.userService.getAllAccounts(query)),
    );

    // auxiliary constants
    protected readonly userRolesEnum = UserRolesEnum;

    constructor() {}

    protected onSearchChanged(search: string) {
        this.router.navigate([], {
            queryParams: { search, page: 1 },
            queryParamsHandling: 'merge', // keeps existing params
        });
    }

    protected onRoleChanged(role: string) {
        this.router.navigate([], {
            queryParams: { role, page: 1 },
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
