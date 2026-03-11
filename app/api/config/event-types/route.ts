import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';
import { auth } from '@/auth';

const createEventTypeSchema = z.object({
    name: z.string().min(1, 'Nome é obrigatório'),
});

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const eventTypes = await prisma.eventType.findMany({
            where: {
                userId: session.user.id,
                active: true,
            },
            orderBy: {
                name: 'asc',
            },
        });
        return NextResponse.json(eventTypes);
    } catch (error) {
        console.error('Erro ao buscar tipos de evento:', error);
        return NextResponse.json(
            { error: 'Erro ao buscar tipos de evento' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const data = createEventTypeSchema.parse(body);

        const eventType = await prisma.eventType.create({
            data: {
                userId: session.user.id,
                name: data.name,
            },
        });

        return NextResponse.json(eventType, { status: 201 });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Dados inválidos', details: (error as any).errors },
                { status: 400 }
            );
        }
        console.error('Erro ao criar tipo de evento:', error);
        return NextResponse.json(
            { error: 'Erro ao criar tipo de evento' },
            { status: 500 }
        );
    }
}
