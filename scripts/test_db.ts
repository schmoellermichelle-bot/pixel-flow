import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
    const user = await prisma.user.findFirst({ where: { email: { contains: 'msch' } } });
    if (!user) return console.log('User not found');
    console.log('User:', user.email);

    const projects = await prisma.albumProject.findMany({
        where: { userId: user.id },
        include: { client: true, albumType: true, user: true }
    });
    console.log('Projects count:', projects.length);
    projects.forEach(p => {
        if (!p.client) console.log('Project missing client:', p.id, p.name);
        if (!p.albumType) console.log('Project missing albumType:', p.id, p.name);
    });
    console.log('Script finished');
}

main()
    .catch(e => console.error(e))
    .finally(() => prisma.$disconnect());
