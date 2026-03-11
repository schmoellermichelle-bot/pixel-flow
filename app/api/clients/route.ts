import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';
import { auth } from '@/auth';

const createClientSchema = z.object({
    name: z.string().min(1, 'Nome do cliente é obrigatório'),
    secondaryName: z.string().optional(),
    eventTypeId: z.string().min(1, 'Tipo de evento é obrigatório'),
    eventDate: z.string().transform((str) => new Date(str)),
    email: z.string().email('Email inválido').optional().or(z.literal('')),
    phone: z.string().optional(),
    contractAlbumTypeId: z.string().min(1, 'Tipo de álbum é obrigatório'),
    isAlbumContracted: z.boolean().default(true),
    historicalContractValue: z.number().optional(),
});

export async function POST(request: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        // Parse client-specific data
        const data = createClientSchema.parse(body);

        const client = await prisma.client.create({
            data: {
                userId: session.user.id,
                name: data.name,
                secondaryName: data.secondaryName,
                eventTypeId: data.eventTypeId,
                eventDate: data.eventDate,
                email: data.email,
                phone: data.phone,
                projects: {
                    create: {
                        userId: session.user.id,
                        albumTypeId: data.contractAlbumTypeId,
                        // Se "albumContracted" é true (incluso), então isContracted é true.
                        isContracted: true,
                        status: 'CONTRACTED',
                        name: 'Álbum Principal',
                        historicalContractValue: data.historicalContractValue,
                    },
                },
            },
        });

        return NextResponse.json(client, { status: 201 });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error.issues }, { status: 400 });
        }
        console.error('Error creating client:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
