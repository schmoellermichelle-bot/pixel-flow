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
        const types = await prisma.albumType.findMany({
            where: {
                userId: session.user.id,
                active: true
            },
            orderBy: { name: 'asc' },
        });
        return NextResponse.json(types);
    } catch (error) {
        console.error('Error fetching album types:', error);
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
        const { name, category, salePriceBase, salePriceExtraPage } = json;

        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        const albumType = await prisma.albumType.create({
            data: {
                userId: session.user.id,
                name,
                category: category || "Laminado",
                salePriceBase: Number(salePriceBase) || 0,
                salePriceExtraPage: Number(salePriceExtraPage) || 0,
            },
        });

        return NextResponse.json(albumType);
    } catch (error) {
        console.error('Error creating album type:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
