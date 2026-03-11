import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('Starting password reset script...');

    const email = 'msch@pixel.com';
    const newPassword = 'password123'; // Setting a known temporary password

    try {
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        const updatedUser = await prisma.user.update({
            where: { email },
            data: { password: hashedPassword }
        });

        console.log(`Success! Password for ${updatedUser.email} has been reset to: ${newPassword}`);
    } catch (error) {
        console.error('Error updating user:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
