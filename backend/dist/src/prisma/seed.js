"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const bcrypt = __importStar(require("bcrypt"));
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
    const hashedAdmin = await bcrypt.hash('Admin@123', 10);
    const hashedUser = await bcrypt.hash('User@123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@todo.local' },
        update: {},
        create: { email: 'admin@todo.local', password: hashedAdmin, name: 'System Admin', role: 'ADMIN' },
    });
    const user = await prisma.user.upsert({
        where: { email: 'user@todo.local' },
        update: {},
        create: { email: 'user@todo.local', password: hashedUser, name: 'Demo User', role: 'USER' },
    });
    const tasks = [
        { title: 'Set up project structure', status: 'COMPLETED', priority: 'HIGH', category: 'Work', tags: ['setup'] },
        { title: 'Write unit tests', status: 'IN_PROGRESS', priority: 'MEDIUM', category: 'Work', tags: ['testing'] },
        { title: 'Deploy to production', status: 'PENDING', priority: 'URGENT', category: 'Work', dueDate: new Date('2026-04-01') },
        { title: 'Read a book', status: 'PENDING', priority: 'LOW', category: 'Personal', tags: ['reading'] },
    ];
    for (const task of tasks) {
        await prisma.task.create({ data: { ...task, userId: user.id } });
    }
    console.log('Seeded:', { admin: admin.email, user: user.email });
}
main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());
//# sourceMappingURL=seed.js.map