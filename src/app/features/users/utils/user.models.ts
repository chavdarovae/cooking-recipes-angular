import {
    IUserRes,
    UserCreateType,
    UserRolesEnum,
    UserUpdateType,
} from 'src/app/utils';
import { MetaDataReqModel } from 'src/app/utils/models/generic.models';

export class UserCreateEditModle {
    id?: string;
    username?: string;
    email?: string;
    password?: string;
    role?: UserRolesEnum;

    constructor(userDTO?: IUserRes) {
        this.id = userDTO?.id;
        this.username = userDTO?.username;
        this.email = userDTO?.email;
        this.role = userDTO?.role ?? UserRolesEnum.USER;
    }

    toCreateDTO(): UserCreateType {
        return {
            username: this.username!,
            email: this.email!,
            password: this.password!,
            role: this.role!,
        };
    }

    toUpdateDTO(): UserUpdateType {
        return {
            id: this.id!,
            username: this.username!,
            email: this.email!,
            role: this.role!,
        };
    }
}

export class UserQuery extends MetaDataReqModel {
    role?: UserRolesEnum;

    constructor(
        public search?: string,
        role?: string,
        page?: string | number,
        pageSize?: string | number,
        sort?: string,
    ) {
        super(page, pageSize, sort);
        this.role = role as UserRolesEnum;
    }
}
