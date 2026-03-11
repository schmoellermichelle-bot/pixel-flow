import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';
import { auth } from '@/auth';

const createProjectSchema = z.object({
    clientId: z.string().min(1, 'Cliente é obrigatório'),
    albumTypeId: z.string().min(1, 'Tipo de álbum é obrigatório'),
    name: z.string().optional(),
    status: z.string().default('CONTRACTED'),
});

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const data = createProjectSchema.parse(body);

        // Verify client belongs to user
        const client = await prisma.client.findUnique({
            where: { id: data.clientId },
        });

        if (!client || client.userId !== session.user.id) {
            return NextResponse.json({ error: 'Client not found or unauthorized' }, { status: 403 });
        }

        const project = await prisma.albumProject.create({
            data: {
                userId: session.user.id,
                clientId: data.clientId,
                albumTypeId: data.albumTypeId,
                name: data.name || 'Novo Álbum',
                status: data.status,
                isContracted: false, // Projetos extras geralmente não fazem parte do contrato original base, ou seja, são pagos a parte (regra default)
            },
        });

        return NextResponse.json(project, { status: 201 });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error.issues }, { status: 400 });
        }
        console.error('Error creating project:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
