import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, EMPTY, Observable, tap, throwError } from 'rxjs';
import { UserCreateEditModle } from 'src/app/features/users/utils/user.models';
import { IAccount, UserRolesEnum } from 'src/app/utils';
import { environment } from 'src/environments/environment';
import { AlertService } from '../util-services/alert.service';

@Injectable({
    providedIn: 'root',
})
export class AuthService {
    // constants
    private readonly AUTH_API_URL = environment.backendUrl + '/api/users';

    // services
    private http = inject(HttpClient);
    private router = inject(Router);
    private alertService = inject(AlertService);

    // service state
    private currUser = signal<IAccount | null | undefined>(undefined);
    readonly isBackendResponsive = signal<boolean>(false);

    // computed
    readonly currUserSig = computed(() => this.currUser());
    readonly isCurrUserGuest = computed(
        () => this.currUser()?.role === UserRolesEnum.GUEST,
    );

    // auxiliary varibles
    private currUserSotrageKey = 'currUser';

    constructor() {
        const storedCurrUser = JSON.parse(
            localStorage.getItem(this.currUserSotrageKey) as string,
        );
        this.setCurrUser(storedCurrUser);
    }

    register(registerData: IAccount): Observable<IAccount> {
        return this.http
            .post<IAccount>(this.AUTH_API_URL + '/register', registerData)
            .pipe(tap((user: IAccount) => this.setCurrUser(user)));
    }

    login(loginData: IAccount): Observable<IAccount> {
        return this.http
            .post<IAccount>(this.AUTH_API_URL + '/login', loginData)
            .pipe(
                tap((user: IAccount) => {
                    this.setCurrUser(user);
                    this.router.navigateByUrl('/');
                }),
                catchError((err: HttpErrorResponse) => {
                    if (err.status === 401) {
                        this.alertService.showAlert({
                            alert: 'Incorrect credentials. Please try again!',
                            type: 'danger',
                        });
                    }
                    return EMPTY;
                }),
            );
    }

    logout(): Observable<any> {
        return this.http.get<IAccount>(this.AUTH_API_URL + '/logout').pipe(
            tap(() => {
                this.setCurrUserAsGuest();
                this.router.navigateByUrl('/');
            }),
        );
    }

    getOwnAccount(): Observable<IAccount> {
        return this.http.get<IAccount>(this.AUTH_API_URL + '/ownAccount').pipe(
            tap((user: IAccount) => {
                this.setCurrUser(user);
                this.isBackendResponsive.set(true);
            }),
            catchError((error: HttpErrorResponse) => {
                if ([401, 403].includes(error.status)) {
                    this.isBackendResponsive.set(true);
                }
                return throwError(() => error);
            }),
        );
    }

    updateOwnAccount(ownAccount: UserCreateEditModle): Observable<IAccount> {
        return this.http
            .put<IAccount>(
                this.AUTH_API_URL + '/ownAccount',
                ownAccount.toUpdateDTO(),
            )
            .pipe(
                tap((updatedAccpint: IAccount) =>
                    this.setCurrUser(updatedAccpint),
                ),
            );
    }

    setCurrUserAsGuest() {
        this.setCurrUser(null);
    }

    private setCurrUser(user: IAccount | null) {
        this.currUser.set(user);
        localStorage.setItem(this.currUserSotrageKey, JSON.stringify(user));
    }
}
