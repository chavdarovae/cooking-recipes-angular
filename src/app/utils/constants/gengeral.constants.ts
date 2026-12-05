import { UserRolesEnum } from '../enums/user.enums';
import { IUserRes } from '../interfaces/user.interface';

export const PAGINATION: { pageSize: number; pageSizeOptions: number[] } = {
    pageSize: 10,
    pageSizeOptions: [5, 10, 20, 30],
};

export const ANONYMOUS_USER: IUserRes = {
    id: '',
    username: '',
    email: '',
    role: UserRolesEnum.GUEST,
};
