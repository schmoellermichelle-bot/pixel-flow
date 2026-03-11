import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';
import { z } from 'zod';

const notifySchema = z.object({
    type: z.enum(['APPROVAL', 'DELIVERY']),
});

export const dynamic = 'force-dynamic';

import { auth } from '@/auth';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;
        const body = await request.json();
        const { type } = notifySchema.parse(body);

        const project = await prisma.albumProject.findUnique({
            where: { id, userId: session.user.id },
            include: { client: true, albumType: true }
        });

        if (!project || !project.client.email) {
            return NextResponse.json({ error: 'Project or Client Email not found' }, { status: 404 });
        }

        if (type === 'APPROVAL') {
            if (!project.approvalLink) {
                return NextResponse.json({ error: 'Approval link missing' }, { status: 400 });
            }

            await sendEmail({
                to: project.client.email,
                subject: `Aprovação do Álbum - ${project.client.name}`,
                html: `
                    <p>Olá ${project.client.name},</p>
                    <p>Seu álbum (${project.name || project.albumType.name}) está pronto para aprovação!</p>
                    <p>Clique no link abaixo para visualizar e aprovar:</p>
                    <p><a href="${project.approvalLink}">${project.approvalLink}</a></p>
                    <p>Atenciosamente,<br>Equipe PixelFlow</p>
                `
            });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error.issues }, { status: 400 });
        }
        console.error('Error sending notification:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
