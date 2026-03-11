import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const email = 'msch@pixel.com';
    const password = '...'; // the real password is not easily guessed, let's just attempt a forced login or check password hash
    
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
        console.log('User not found');
        return;
    }
    console.log('User found:', user.email, 'Approved:', user.approved);
    
    // We don't know the password to test `bcrypt.compare`.
    // Let's generate a new password to guarantee access, or wait.
}

main().finally(() => prisma.$disconnect());
