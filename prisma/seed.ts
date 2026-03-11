import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
import bcrypt from 'bcryptjs';

async function main() {
    // 1. Limpar banco (opcional, mas como vamos rodar o reset, o banco já vem vazio)
    // Se quiser adicionar dados iniciais reais, coloque aqui.

    const password = await bcrypt.hash('123456', 10);
    const mschPassword = await bcrypt.hash('99772880', 10);

    // Create Admin user
    await prisma.user.upsert({
        where: { email: 'admin@pixel.com' },
        update: {},
        create: {
            email: 'admin@pixel.com',
            name: 'Admin',
            password: password,
            approved: true,
            role: 'ADMIN'
        },
    });

    // Create MSCH user (also Admin)
    await prisma.user.upsert({
        where: { email: 'msch@pixel.com' },
        update: {
            role: 'ADMIN',
            approved: true
        },
        create: {
            email: 'msch@pixel.com',
            name: 'Michelle',
            password: mschPassword,
            approved: true,
            role: 'ADMIN'
        },
    });

    // Create Test user (Waiting for approval)
    await prisma.user.upsert({
        where: { email: 'teste@pixel.com' },
        update: {},
        create: {
            email: 'teste@pixel.com',
            name: 'Usuário Teste',
            password: password,
            approved: false,
            role: 'USER'
        },
    });

    console.log('Seed completed: Admin, Michelle (Admin) and Test (Pending) users created.');
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
