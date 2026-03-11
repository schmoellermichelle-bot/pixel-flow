import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';
import { auth } from '@/auth';

const updateProjectSchema = z.object({
    status: z.string().optional(),
    cancellationReason: z.string().optional(),
    extrasCost: z.number().optional(),
    extraPages: z.number().optional(),
    readjustmentValue: z.number().optional(),
    selectedBinderyId: z.string().optional().nullable(),
    approvalLink: z.string().optional().nullable(),
    notes: z.string().optional(),
});

export async function PATCH(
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
        const data = updateProjectSchema.parse(body);

        // Check ownership and current status
        const currentProject = await prisma.albumProject.findFirst({
            where: { id, userId: session.user.id },
            include: { client: true }
        });

        if (!currentProject) {
            return NextResponse.json({ error: 'Project not found' }, { status: 404 });
        }

        if (data.approvalLink && !currentProject.approvalLink && data.status === 'WAITING_APPROVAL') {
            // Send email
            const { sendEmail } = await import('@/lib/email');
            if (currentProject.client.email) {
                await sendEmail({
                    to: currentProject.client.email,
                    subject: `Aprovação do Álbum - ${currentProject.client.name}`,
                    html: `
                        <p>Olá ${currentProject.client.name},</p>
                        <p>Seu álbum está pronto para aprovação!</p>
                        <p>Clique no link abaixo para visualizar e aprovar:</p>
                        <p><a href="${data.approvalLink}">${data.approvalLink}</a></p>
                        <p>Atenciosamente,<br>Equipe PixelFlow</p>
                     `
                }).catch(err => console.error('Failed to send email:', err));
            }
        }

        const project = await prisma.albumProject.update({
            where: { id }, // Already verified ownership via findFirst
            data: data,
        });

        return NextResponse.json(project);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error.issues }, { status: 400 });
        }
        console.error('Error updating project:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
