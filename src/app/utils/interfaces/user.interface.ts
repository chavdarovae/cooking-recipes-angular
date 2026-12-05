import { UserRolesEnum } from '../enums/user.enums';

export interface IUserRes {
    id: string;
    username: string;
    email: string;
    role: UserRolesEnum;
}

export type UserUpdateType = IUserRes;
export type UserCreateType = Omit<IUserRes, 'id'> | { password: string };
export type UserLoginType = Omit<UserCreateType, 'role'>;
