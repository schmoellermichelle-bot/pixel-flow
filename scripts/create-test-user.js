const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    const email = 'teste@pixel.com';
    const password = '121212';
    const name = 'Usuário Teste';

    console.log(`Creating test user: ${email}...`);

    const hashedPassword = await bcrypt.hash(password, 10);

    // 1. Create or Update User
    const user = await prisma.user.upsert({
        where: { email },
        update: { password: hashedPassword },
        create: {
            email,
            name,
            password: hashedPassword,
        },
    });

    console.log(`User created/updated: ${user.id}`);

    // 2. Clear existing data for this user to avoid duplicates if re-running
    // Be careful with deleteMany in production, but for a test script it's fine
    await prisma.albumProject.deleteMany({ where: { userId: user.id } });
    await prisma.client.deleteMany({ where: { userId: user.id } });
    await prisma.binderyPrice.deleteMany({ where: { albumType: { userId: user.id } } });
    await prisma.bindery.deleteMany({ where: { userId: user.id } });
    await prisma.albumType.deleteMany({ where: { userId: user.id } });
    await prisma.eventType.deleteMany({ where: { userId: user.id } });

    console.log('Cleaned up old data for this user.');

    // 3. Create Configuration Data (Event Types)
    const weddingType = await prisma.eventType.create({
        data: { name: 'Casamento', userId: user.id, active: true }
    });
    const birthdayType = await prisma.eventType.create({
        data: { name: 'Aniversário', userId: user.id, active: true }
    });

    // 4. Create Configuration Data (Album Types)
    const album30x30 = await prisma.albumType.create({
        data: {
            name: '30x30 Panorâmico',
            salePriceBase: 1500.00,
            salePriceExtraPage: 80.00,
            userId: user.id
        }
    });
    const album25x25 = await prisma.albumType.create({
        data: {
            name: '25x25 Standard',
            salePriceBase: 1200.00,
            salePriceExtraPage: 60.00,
            userId: user.id
        }
    });

    // 5. Create Configuration Data (Bindery)
    const bindery = await prisma.bindery.create({
        data: {
            name: 'Encadernadora Pro',
            contactInfo: 'contato@pro.com | (11) 9999-9999',
            userId: user.id,
            prices: {
                create: [
                    {
                        albumTypeId: album30x30.id,
                        costBase: 400.00,
                        costExtraPage: 25.00
                    },
                    {
                        albumTypeId: album25x25.id,
                        costBase: 300.00,
                        costExtraPage: 20.00
                    }
                ]
            }
        }
    });

    // 6. Create Clients & Projects

    // Client 1 - Contracted
    const client1 = await prisma.client.create({
        data: {
            name: 'Ana & Pedro',
            email: 'ana@example.com',
            eventDate: new Date('2024-12-15'), // Future? Or recent past.
            eventTypeId: weddingType.id,
            userId: user.id,
            projects: {
                create: {
                    name: 'Álbum Casamento',
                    albumTypeId: album30x30.id,
                    status: 'CONTRACTED',
                    isContracted: true,
                    userId: user.id
                }
            }
        }
    });

    // Client 2 - Design (Ready to start)
    const client2 = await prisma.client.create({
        data: {
            name: 'Festa 15 Anos Julia',
            eventDate: new Date('2024-01-20'),
            eventTypeId: birthdayType.id,
            userId: user.id,
            projects: {
                create: {
                    name: 'Álbum 15 Anos',
                    albumTypeId: album25x25.id,
                    status: 'DESIGN',
                    isContracted: true,
                    userId: user.id,
                    extraPages: 2
                }
            }
        }
    });

    // Client 3 - Delivered
    const client3 = await prisma.client.create({
        data: {
            name: 'Roberto & Carla',
            eventDate: new Date('2023-10-10'),
            eventTypeId: weddingType.id,
            userId: user.id,
            projects: {
                create: {
                    name: 'Álbum Principal',
                    albumTypeId: album30x30.id,
                    status: 'DELIVERED',
                    isContracted: true,
                    userId: user.id,
                    extraPages: 5,
                    selectedBinderyId: bindery.id,
                    extrasCost: 150.00
                }
            }
        }
    });

    console.log('Seed data created successfully!');
    console.log(`Login: ${email}`);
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
