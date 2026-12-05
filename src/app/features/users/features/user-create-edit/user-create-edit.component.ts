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
import { catchError, EMPTY, exhaustMap, Observable, Subject, tap } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { InputFieldComponent, InputSelectComponent } from 'src/app/ui';
import { IUserRes, UserRolesEnum } from 'src/app/utils';
import { AlertService, PaginationService } from 'src/app/data-access';
import { UserCreateEditModle, UserQuery } from '../../utils/user.models';
import { UserService } from '../../data-access/user.service';

type UserInteractionType = 'update' | 'delete' | 'create';

@Component({
    selector: 'rcp-user-create-edit',
    templateUrl: './user-create-edit.component.html',
    styleUrl: './user-create-edit.component.scss',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        InputFieldComponent,
        InputSelectComponent,
    ],
})
export class UserCreateEditComponent implements OnInit {
    // services
    private userService = inject(UserService);
    private alertService = inject(AlertService);
    private router = inject(Router);
    protected paginationService = inject(PaginationService<UserQuery>);

    // input from url
    readonly id = input<string | undefined>();

    // computed
    protected readonly currMode = computed<UserInteractionType>(() => {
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
    protected user!: UserCreateEditModle;
    private currInteraction!: UserInteractionType;

    // user interaction stream
    protected userIteractionSubj: Subject<UserInteractionType> = new Subject();
    protected userIteraction$!: Observable<IUserRes>;

    // auxiliary constants
    protected readonly userRolesEnum = UserRolesEnum;

    ngOnInit(): void {
        this.user = new UserCreateEditModle(history.state?.['user']);
        this.userIteraction$ = this.getUserInteractionStream();
    }

    private getUserInteractionStream(): Observable<IUserRes> {
        return this.userIteractionSubj.asObservable().pipe(
            exhaustMap((action: UserInteractionType) => {
                this.currInteraction = action;
                const request$ = this.getObservableByInteraction(action);
                return request$.pipe(
                    tap(() => {
                        this.router.navigateByUrl('/users');
                        this.alertService.showAlert({
                            alert: `The user was successfully ${this.currInteraction}d!`,
                            type: 'success',
                        });
                    }),
                    catchError((err: HttpErrorResponse) => {
                        console.error('User operation failed:', err);
                        this.alertService.showAlert({
                            alert: `Something went wrong! The user could not be ${this.currInteraction}d!`,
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
    ): Observable<IUserRes> {
        switch (action) {
            case 'create':
                return this.userService.createAccount(this.user);
            case 'update':
                return this.userService.updateAccount(this.user);
            case 'delete':
                return this.userService.deleteAccount(this.id()!);
        }
    }
}
