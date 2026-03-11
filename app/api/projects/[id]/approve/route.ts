import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // 1. Update project status
        const project = await prisma.albumProject.update({
            where: { id },
            data: {
                status: 'APPROVED', // Ensure this status exists in logic/frontend or map to one that exists like WAITING_BINDING or similar. 
                // Wait, user asked for "Aprovado". Let's use "APPROVED" and update frontend options.
            },
            include: { client: true, albumType: true }
        });

        // 2. Notify Photographer (System Owner)
        // We send to SMTP_USER usually, or a specific admin email.
        const photographerEmail = process.env.SMTP_USER;

        if (photographerEmail) {
            await sendEmail({
                to: photographerEmail,
                subject: `ÁLBUM APROVADO: ${project.client.name}`,
                html: `
                    <h1>O Álbum foi Aprovado!</h1>
                    <p>O cliente <strong>${project.client.name}</strong> aprovou o álbum <strong>${project.name || project.albumType.name}</strong>.</p>
                    <p>Status atualizado para: Aprovado.</p>
                    <p>Acesse o sistema para iniciar a produção.</p>
                `
            }).catch(err => console.error('Failed to notify photographer:', err));
        }

        return NextResponse.json({ success: true, project });
    } catch (error) {
        console.error('Error approving project:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
