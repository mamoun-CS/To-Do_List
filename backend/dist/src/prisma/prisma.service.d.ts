import { OnModuleInit } from '@nestjs/common';
declare let PrismaClientClass: any;
export declare class PrismaService extends PrismaClientClass implements OnModuleInit {
    onModuleInit(): Promise<void>;
}
export {};
