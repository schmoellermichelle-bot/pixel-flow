import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const bindery = await prisma.bindery.findUnique({
            where: { id },
            include: {
                prices: {
                    include: {
                        albumType: true
                    }
                }
            }
        });

        if (!bindery) {
            return NextResponse.json({ error: 'Bindery not found' }, { status: 404 });
        }

        return NextResponse.json(bindery);
    } catch (error) {
        console.error('Error fetching bindery:', error);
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
        const { name, contactInfo, prices } = json;

        // Update basic info
        const bindery = await prisma.bindery.update({
            where: { id },
            data: {
                name,
                contactInfo,
            },
        });

        // Update prices if provided
        if (prices && Array.isArray(prices)) {
            for (const price of prices) {
                // If ID exists, update. If not (new album type added later), create/upsert.
                if (price.id) {
                    await prisma.binderyPrice.update({
                        where: { id: price.id },
                        data: {
                            costBase: Number(price.costBase),
                            costExtraPage: Number(price.costExtraPage),
                        }
                    });
                } else if (price.albumTypeId) {
                    await prisma.binderyPrice.upsert({
                        where: {
                            binderyId_albumTypeId: {
                                binderyId: id,
                                albumTypeId: price.albumTypeId
                            }
                        },
                        create: {
                            binderyId: id,
                            albumTypeId: price.albumTypeId,
                            costBase: Number(price.costBase),
                            costExtraPage: Number(price.costExtraPage),
                        },
                        update: {
                            costBase: Number(price.costBase),
                            costExtraPage: Number(price.costExtraPage),
                        }
                    });
                }
            }
        }

        return NextResponse.json(bindery);
    } catch (error) {
        console.error('Error updating bindery:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        // Check if bindery is used in any project
        const usageCount = await prisma.albumProject.count({
            where: { selectedBinderyId: id },
        });

        if (usageCount > 0) {
            return NextResponse.json(
                { error: 'Cannot delete: This bindery is assigned to existing projects.' },
                { status: 400 }
            );
        }

        // Delete related prices first
        await prisma.binderyPrice.deleteMany({
            where: { binderyId: id },
        });

        await prisma.bindery.delete({
            where: { id },
        });

        return NextResponse.json({ message: 'Bindery deleted' });
    } catch (error) {
        console.error('Error deleting bindery:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
