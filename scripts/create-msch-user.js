const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    // Using a valid email format for login as NextAuth usually expects emails, 
    // but if the name is MSCH, I'll set email to something predictable or ask?
    // User said "usuario MSCH", usually implies name. I'll assume email is required.
    // I will use 'msch@pixel.com' as email and 'MSCH' as name.

    const email = 'msch@pixel.com';
    const password = '99772880';
    const name = 'MSCH';

    console.log(`Creating user: ${name} (${email})...`);

    const hashedPassword = await bcrypt.hash(password, 10);

    // 1. Create or Update User
    const user = await prisma.user.upsert({
        where: { email },
        update: {
            password: hashedPassword,
            name: name
        },
        create: {
            email,
            name,
            password: hashedPassword,
        },
    });

    console.log(`User created/updated: ${user.id}`);

    // 2. Clear existing data for this user to ensure it is "empty"
    await prisma.albumProject.deleteMany({ where: { userId: user.id } });
    await prisma.client.deleteMany({ where: { userId: user.id } });
    await prisma.binderyPrice.deleteMany({ where: { albumType: { userId: user.id } } });
    await prisma.bindery.deleteMany({ where: { userId: user.id } });
    await prisma.albumType.deleteMany({ where: { userId: user.id } });
    await prisma.eventType.deleteMany({ where: { userId: user.id } });

    console.log('Cleaned up data for this user (User is empty).');
    console.log(`Login Email: ${email}`);
    console.log(`Pass: ${password}`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
