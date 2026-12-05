import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, EMPTY, Observable, tap, throwError } from 'rxjs';
import { UserCreateEditModle } from 'src/app/features/users/utils/user.models';
import {
    ANONYMOUS_USER,
    IUserRes,
    UserCreateType,
    UserLoginType,
    UserRolesEnum,
} from 'src/app/utils';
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
    private currUser = signal<IUserRes>(ANONYMOUS_USER);
    readonly isBackendResponsive = signal<boolean>(false);

    // computed
    readonly currUserSig = computed(() => this.currUser());
    readonly isCurrUserGuest = computed(
        () => this.currUser()?.role === UserRolesEnum.GUEST,
    );

    // methods
    readonly isCurrUserId = (id: string | undefined): boolean => {
        return this.currUserSig()?.id === id;
    };

    // auxiliary varibles
    private currUserSotrageKey = 'currUser';

    constructor() {
        const storedCurrUser = JSON.parse(
            localStorage.getItem(this.currUserSotrageKey) as string,
        );
        this.setCurrUser(storedCurrUser);
    }

    register(registerData: UserCreateType): Observable<IUserRes> {
        return this.http
            .post<IUserRes>(this.AUTH_API_URL + '/register', registerData)
            .pipe(tap((user: IUserRes) => this.setCurrUser(user)));
    }

    login(loginData: UserLoginType): Observable<IUserRes> {
        return this.http
            .post<IUserRes>(this.AUTH_API_URL + '/login', loginData)
            .pipe(
                tap((user: IUserRes) => {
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
        return this.http.get<IUserRes>(this.AUTH_API_URL + '/logout').pipe(
            tap(() => {
                this.setCurrUserAsGuest();
                this.router.navigateByUrl('/');
            }),
        );
    }

    getOwnAccount(): Observable<IUserRes> {
        return this.http.get<IUserRes>(this.AUTH_API_URL + '/ownAccount').pipe(
            tap((user: IUserRes) => {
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

    updateOwnAccount(ownAccount: UserCreateEditModle): Observable<IUserRes> {
        return this.http
            .put<IUserRes>(
                this.AUTH_API_URL + '/ownAccount',
                ownAccount.toUpdateDTO(),
            )
            .pipe(
                tap((updatedAccpint: IUserRes) =>
                    this.setCurrUser(updatedAccpint),
                ),
            );
    }

    setCurrUserAsGuest() {
        this.setCurrUser(ANONYMOUS_USER);
    }

    private setCurrUser(user: IUserRes) {
        this.currUser.set(user);
        localStorage.setItem(this.currUserSotrageKey, JSON.stringify(user));
    }
}
