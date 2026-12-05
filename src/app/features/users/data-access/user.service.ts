import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
    catchError,
    first,
    Observable,
    shareReplay,
    Subject,
    switchMap,
    tap,
    throwError,
} from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { IAccount, IGenericListRes, IMetaDataListRes } from 'src/app/utils';
import { environment } from 'src/environments/environment';
import {
    UserCreateItem,
    UserQuery,
    UserUpdateItem,
} from 'src/app/features/users/utils/user.models';
import { PaginationService } from 'src/app/data-access';

@Injectable({
    providedIn: 'root',
})
export class UserService {
    // constants
    private accountApi = environment.backendUrl + '/api/users';

    // services
    private http = inject(HttpClient);
    private paginationService = inject(PaginationService);

    // service state account list
    private relaodAccountsSubj: Subject<UserQuery> = new Subject();
    private accounts$: Observable<IGenericListRes<IAccount>> =
        this.relaodAccountsSubj.asObservable().pipe(
            switchMap((query: UserQuery) => this.getAllAccounts(query)),
            shareReplay(),
        );
    accountsSig = toSignal(this.accounts$, {
        initialValue: {
            data: [] as IAccount[],
            metaData: {} as IMetaDataListRes,
        },
    });

    constructor() {}

    relaodAccountList(query: UserQuery) {
        this.relaodAccountsSubj.next(query);
    }

    getAllAccounts(query: UserQuery): Observable<IGenericListRes<IAccount>> {
        const params =
            this.paginationService.transformQueryIntoParams<UserQuery>(query);
        return this.http.get<IGenericListRes<IAccount>>(
            this.accountApi + '/accounts',
            { params },
        );
    }

    getAccount(userId: string): Observable<IAccount> {
        return this.http
            .get<IAccount>(this.accountApi + '/accounts/' + userId)
            .pipe(first());
    }

    createAccount(createDto: UserCreateItem): Observable<IAccount> {
        return this.http
            .post<IAccount>(this.accountApi + '/accounts', createDto)
            .pipe(first());
    }

    updateAccount(modifiedUser: UserUpdateItem): Observable<IAccount> {
        return this.http
            .put<IAccount>(
                this.accountApi + '/accounts/' + modifiedUser.id,
                modifiedUser,
            )
            .pipe(first());
    }

    deleteAccount(id: string): Observable<IAccount> {
        return this.http
            .delete<IAccount>(this.accountApi + '/accounts/' + id)
            .pipe(first());
    }
}
