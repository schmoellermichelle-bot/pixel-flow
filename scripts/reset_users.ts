import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🔄 Iniciando recriação de usuários...');

    // Deletar os usuários msch e admin
    const emailsToDelete = ['msch@pixel.com', 'admin@pixel.com'];

    for (const email of emailsToDelete) {
        try {
            await prisma.user.delete({
                where: { email },
            });
            console.log(`✅ Usuário ${email} deletado com sucesso.`);
        } catch (error: any) {
            // Se o usuário não existir, o Prisma lança um erro, a gente só ignora
            if (error.code === 'P2025') {
                console.log(`ℹ️ Usuário ${email} não existia, prosseguindo...`);
            } else {
                console.error(`❌ Erro ao deletar ${email}:`, error);
            }
        }
    }

    // Recriar os usuários
    console.log('🔨 Criando usuários novamente...');
    const hashedAdminPassword = await bcrypt.hash('admin123', 10);
    const hashedMschPassword = await bcrypt.hash('password123', 10);

    try {
        await prisma.user.create({
            data: {
                name: 'Administrador',
                email: 'admin@pixel.com',
                password: hashedAdminPassword,
                approved: true,
                role: 'ADMIN',
            },
        });
        console.log('✅ Usuário admin@pixel.com criado com sucesso.');

        await prisma.user.create({
            data: {
                name: 'Michelle',
                email: 'msch@pixel.com',
                password: hashedMschPassword,
                approved: true,
                role: 'ADMIN', // msch é admin também conforme histórico
            },
        });
        console.log('✅ Usuário msch@pixel.com criado com sucesso.');

    } catch (error) {
        console.error('❌ Erro ao criar usuários:', error);
    } finally {
        await prisma.$disconnect();
        console.log('✅ Script finalizado.');
    }
}

main();
