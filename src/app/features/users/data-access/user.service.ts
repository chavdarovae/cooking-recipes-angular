import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IGenericListRes, IUserRes } from 'src/app/utils';
import { environment } from 'src/environments/environment';
import {
    UserCreateEditModle,
    UserQuery,
} from 'src/app/features/users/utils/user.models';
import { MetaDataReqModel } from 'src/app/utils/models/generic.models';

@Injectable({
    providedIn: 'root',
})
export class UserService {
    // constants
    private USER_API_URL = environment.backendUrl + '/api/users/accounts';

    // services
    private http = inject(HttpClient);

    constructor() {}

    getAllAccounts(query: UserQuery): Observable<IGenericListRes<IUserRes>> {
        const params =
            MetaDataReqModel.transformQueryIntoParams<UserQuery>(query);
        return this.http.get<IGenericListRes<IUserRes>>(this.USER_API_URL, {
            params,
        });
    }

    getAccount(userId: string): Observable<IUserRes> {
        return this.http.get<IUserRes>(this.USER_API_URL + '/' + userId);
    }

    createAccount(userModel: UserCreateEditModle): Observable<IUserRes> {
        return this.http.post<IUserRes>(
            this.USER_API_URL + '',
            userModel.toCreateDTO(),
        );
    }

    updateAccount(userModel: UserCreateEditModle): Observable<IUserRes> {
        return this.http.put<IUserRes>(
            this.USER_API_URL + '/' + userModel.id,
            userModel.toUpdateDTO(),
        );
    }

    deleteAccount(id: string): Observable<IUserRes> {
        return this.http.delete<IUserRes>(this.USER_API_URL + '/' + id);
    }
}
