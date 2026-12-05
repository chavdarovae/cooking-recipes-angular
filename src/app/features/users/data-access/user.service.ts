import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { first, Observable } from 'rxjs';
import { IAccount, IGenericListRes } from 'src/app/utils';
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
    private USER_API_URL = environment.backendUrl + '/api/users/accounts';

    // services
    private http = inject(HttpClient);
    private paginationService = inject(PaginationService);

    constructor() {}

    getAllAccounts(query: UserQuery): Observable<IGenericListRes<IAccount>> {
        const params =
            this.paginationService.transformQueryIntoParams<UserQuery>(query);
        return this.http.get<IGenericListRes<IAccount>>(this.USER_API_URL, {
            params,
        });
    }

    getAccount(userId: string): Observable<IAccount> {
        return this.http
            .get<IAccount>(this.USER_API_URL + '/' + userId)
            .pipe(first());
    }

    createAccount(createDto: UserCreateItem): Observable<IAccount> {
        return this.http
            .post<IAccount>(this.USER_API_URL + '', createDto)
            .pipe(first());
    }

    updateAccount(modifiedUser: UserUpdateItem): Observable<IAccount> {
        return this.http
            .put<IAccount>(
                this.USER_API_URL + '/' + modifiedUser.id,
                modifiedUser,
            )
            .pipe(first());
    }

    deleteAccount(id: string): Observable<IAccount> {
        return this.http
            .delete<IAccount>(this.USER_API_URL + '/' + id)
            .pipe(first());
    }
}
