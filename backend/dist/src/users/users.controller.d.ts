import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
interface AuthRequest extends Request {
    user: {
        id: string;
        email: string;
        role: string;
    };
}
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(req: AuthRequest): Promise<any>;
    updateProfile(req: AuthRequest, updateUserDto: UpdateUserDto): Promise<any>;
    remove(req: AuthRequest): Promise<any>;
}
export {};
