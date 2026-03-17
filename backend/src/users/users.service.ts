import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  private get db(): any {
    return this.prisma as any;
  }

  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const existing = await this.db.user.findUnique({ where: { email: createUserDto.email } });
    if (existing) throw new ConflictException('Email already in use');

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const user = await this.db.user.create({ data: { ...createUserDto, password: hashedPassword } });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, refreshToken, ...result } = user;
    return result;
  }

  async findByEmail(email: string) {
    return this.db.user.findUnique({ where: { email } });
  }

  async findById(id: string) {
    const user = await this.db.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, refreshToken, ...result } = user;
    return result;
  }

  async updateRefreshToken(userId: string, refreshToken: string | null) {
    let hashed = refreshToken;
    if (hashed) hashed = await bcrypt.hash(hashed, 10);
    await this.db.user.update({ where: { id: userId }, data: { refreshToken: hashed } });
  }

  async softDelete(id: string) {
    return this.db.user.update({ where: { id }, data: { deletedAt: new Date(), isActive: false } });
  }
}
