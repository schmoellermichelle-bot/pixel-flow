import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const albumType = await prisma.albumType.findUnique({
            where: { id },
        });

        if (!albumType) {
            return NextResponse.json({ error: 'Album type not found' }, { status: 404 });
        }

        return NextResponse.json(albumType);
    } catch (error) {
        console.error('Error fetching album type:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const json = await request.json();
        const { name, category, salePriceBase, salePriceExtraPage, active } = json;

        const albumType = await prisma.albumType.update({
            where: { id },
            data: {
                name,
                category,
                salePriceBase: Number(salePriceBase),
                salePriceExtraPage: Number(salePriceExtraPage),
                active: active !== undefined ? active : undefined,
            },
        });

        return NextResponse.json(albumType);
    } catch (error) {
        console.error('Error updating album type:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        // Check if album type is used in any project
        const usageCount = await prisma.albumProject.count({
            where: { albumTypeId: id },
        });

        if (usageCount > 0) {
            return NextResponse.json(
                { error: 'Cannot delete: This album type is used in existing projects.' },
                { status: 400 }
            );
        }

        // Check if album type is used in binderies prices (create dependency)
        // Actually, we can delete prices associated with this album type if we delete the album type.
        // It's safer to delete related prices as they are just configuration.
        await prisma.binderyPrice.deleteMany({
            where: { albumTypeId: id },
        });

        await prisma.albumType.delete({
            where: { id },
        });

        return NextResponse.json({ message: 'Album type deleted' });
    } catch (error) {
        console.error('Error deleting album type:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
