import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const updateEventTypeSchema = z.object({
    name: z.string().min(1, 'Nome é obrigatório').optional(),
    active: z.boolean().optional(),
});

interface RouteParams {
    params: Promise<{ id: string }>;
}

export async function PUT(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params;
        const body = await request.json();
        const data = updateEventTypeSchema.parse(body);

        const eventType = await prisma.eventType.update({
            where: { id },
            data,
        });

        return NextResponse.json(eventType);
    } catch (error) {
        console.error('Erro ao atualizar tipo de evento:', error);
        return NextResponse.json(
            { error: 'Erro ao atualizar tipo de evento' },
            { status: 500 }
        );
    }
}

export async function DELETE(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params;
        // Soft delete
        await prisma.eventType.update({
            where: { id },
            data: { active: false },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Erro ao excluir tipo de evento:', error);
        return NextResponse.json(
            { error: 'Erro ao excluir tipo de evento' },
            { status: 500 }
        );
    }
}
