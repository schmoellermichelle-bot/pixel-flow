import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const binderies = await prisma.bindery.findMany({
            where: { userId: session.user.id },
            include: {
                prices: true,
            },
            orderBy: { name: 'asc' },
        });
        return NextResponse.json(binderies);
    } catch (error) {
        console.error('Error fetching binderies:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const json = await request.json();
        const { name, contactInfo } = json;

        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        const bindery = await prisma.bindery.create({
            data: {
                userId: session.user.id,
                name,
                contactInfo,
            },
        });

        // Initialize prices for all existing album types with 0 cost
        const albumTypes = await prisma.albumType.findMany({ where: { active: true } });

        if (albumTypes.length > 0) {
            await prisma.binderyPrice.createMany({
                data: albumTypes.map(type => ({
                    binderyId: bindery.id,
                    albumTypeId: type.id,
                    costBase: 0,
                    costExtraPage: 0
                }))
            });
        }

        return NextResponse.json(bindery);
    } catch (error) {
        console.error('Error creating bindery:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
