import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';
import { auth } from '@/auth';

const updateTemplateSchema = z.object({
    type: z.enum(['APPROVAL_EMAIL', 'APPROVAL_WHATSAPP', 'DELIVERY_EMAIL', 'DELIVERY_WHATSAPP']),
    subject: z.string().optional(),
    content: z.string().min(1, 'Conteúdo é obrigatório'),
});

const defaultTemplates = {
    APPROVAL_WHATSAPP: {
        content: 'Olá {clientName}! Segue o link para aprovação do seu álbum ({projectName}): {link}'
    },
    APPROVAL_EMAIL: {
        subject: 'Aprovação do Álbum - {clientName}',
        content: 'Olá {clientName},\n\nSegue o link para aprovação do seu álbum ({projectName}):\n{link}\n\nPor favor, acesse o link e clique em \'Aprovar Álbum\' se estiver tudo correto.\n\nFico no aguardo!'
    },
    DELIVERY_WHATSAPP: {
        content: 'Olá {clientName}! Segue o link para download dos arquivos do seu álbum ({projectName}): {link}'
    },
    DELIVERY_EMAIL: {
        subject: 'Arquivos do Álbum - {clientName}',
        content: 'Olá {clientName},\n\nSegue o link para download dos arquivos do seu álbum ({projectName}):\n{link}\n\nQualquer dúvida, estou à disposição.'
    }
};

export const dynamic = 'force-dynamic';

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const templates = await prisma.messageTemplate.findMany({
            where: { userId: session.user.id }
        });

        // Merge with defaults if missing
        const response = Object.entries(defaultTemplates).map(([type, defaults]) => {
            const found = templates.find(t => t.type === type);
            return {
                type,
                subject: found?.subject ?? (defaults as any).subject ?? '',
                content: found?.content ?? defaults.content,
                isCustom: !!found
            };
        });

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching templates:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const data = updateTemplateSchema.parse(body);

        const template = await prisma.messageTemplate.upsert({
            where: {
                userId_type: {
                    userId: session.user.id,
                    type: data.type
                }
            },
            create: {
                userId: session.user.id,
                type: data.type,
                subject: data.subject,
                content: data.content,
            },
            update: {
                subject: data.subject,
                content: data.content,
            }
        });

        return NextResponse.json(template);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error.issues }, { status: 400 });
        }
        console.error('Error updating template:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
