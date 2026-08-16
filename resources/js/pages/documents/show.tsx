import { Head, Link, router } from '@inertiajs/react';
import { DownloadIcon, FileTextIcon, Trash2Icon } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Document } from '@/types';

type Props = {
    document: Document;
    can: { delete: boolean };
};

export default function DocumentShow({ document, can }: Props) {
    function handleDelete() {
        if (!confirm(`Supprimer le document "${document.name}" ?`)) {
            return;
        }

        router.delete(
            `/projects/${document.project_id}/documents/${document.id}`,
        );
    }

    return (
        <>
            <Head title={document.name} />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={document.name}
                    actions={
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" asChild>
                                <Link
                                    href={`/projects/${document.project_id}/documents`}
                                >
                                    ← Retour aux documents
                                </Link>
                            </Button>
                            {can.delete && (
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={handleDelete}
                                >
                                    <Trash2Icon className="size-4" />
                                    Supprimer
                                </Button>
                            )}
                        </div>
                    }
                />

                <Card className="mx-auto w-full max-w-xl">
                    <CardContent className="space-y-4 pt-6">
                        <div className="flex items-center gap-3">
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
                                <FileTextIcon className="size-6 text-primary" />
                            </div>
                            <div className="min-w-0">
                                <p className="truncate font-medium">
                                    {document.name}
                                </p>
                                <Badge variant="secondary">
                                    {document.type.label}
                                </Badge>
                            </div>
                        </div>

                        <dl className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">
                                    Taille
                                </dt>
                                <dd className="font-medium">
                                    {document.formatted_size ?? '—'}
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">
                                    Ajouté par
                                </dt>
                                <dd className="font-medium">
                                    {document.uploader?.name ?? '—'}
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">
                                    Ajouté le
                                </dt>
                                <dd className="font-medium">
                                    {new Date(
                                        document.created_at,
                                    ).toLocaleString('fr-FR', {
                                        dateStyle: 'medium',
                                        timeStyle: 'short',
                                    })}
                                </dd>
                            </div>
                        </dl>

                        <Button className="w-full" asChild>
                            <a
                                href={document.url}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <DownloadIcon className="size-4" />
                                Télécharger
                            </a>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

DocumentShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Projets', href: '/projects' },
    ],
};
