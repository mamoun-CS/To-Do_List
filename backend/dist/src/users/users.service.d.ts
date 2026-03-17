import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
export declare class UsersService {
    private prisma;
    private get db();
    constructor(prisma: PrismaService);
    create(createUserDto: CreateUserDto): Promise<any>;
    findByEmail(email: string): Promise<any>;
    findById(id: string): Promise<any>;
    updateRefreshToken(userId: string, refreshToken: string | null): Promise<void>;
    softDelete(id: string): Promise<any>;
}
