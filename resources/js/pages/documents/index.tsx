import { Head, Link, router, useForm } from '@inertiajs/react';
import { FileTextIcon, PlusIcon, Trash2Icon, UploadIcon } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { Document, DocumentType, Paginated } from '@/types';

type Props = {
    project: { id: number; name: string };
    documents: Paginated<Document>;
    can: { upload: boolean };
};

const TYPE_OPTIONS: { value: DocumentType; label: string }[] = [
    { value: 'cahier_des_charges', label: 'Cahier des charges' },
    { value: 'contrat', label: 'Contrat' },
    { value: 'image', label: 'Image' },
    { value: 'pdf', label: 'PDF' },
    { value: 'capture_ecran', label: 'Capture écran' },
    { value: 'autre', label: 'Autre' },
];

function UploadForm({ project }: { project: { id: number; name: string } }) {
    const [open, setOpen] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm<{
        project_id: number;
        name: string;
        type: DocumentType;
        file: File | null;
    }>({
        project_id: project.id,
        name: '',
        type: 'autre',
        file: null,
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post(`/projects/${project.id}/documents`, {
            forceFormData: true,
            onSuccess: () => {
                reset();
                setOpen(false);
            },
        });
    }

    if (!open) {
        return (
            <Button size="sm" onClick={() => setOpen(true)}>
                <PlusIcon className="size-4" />
                Uploader
            </Button>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base">
                    Uploader un document
                </CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="name">Nom *</Label>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(e) =>
                                    setData('name', e.target.value)
                                }
                                aria-invalid={!!errors.name}
                            />
                            {errors.name && (
                                <p className="text-xs text-destructive">
                                    {errors.name}
                                </p>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="type">Type *</Label>
                            <Select
                                value={data.type}
                                onValueChange={(v) =>
                                    setData('type', v as DocumentType)
                                }
                            >
                                <SelectTrigger id="type" className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {TYPE_OPTIONS.map((o) => (
                                        <SelectItem
                                            key={o.value}
                                            value={o.value}
                                        >
                                            {o.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="file">
                            Fichier * (PDF, image, doc — 10 Mo max)
                        </Label>
                        <input
                            id="file"
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1 file:text-sm file:text-foreground"
                            onChange={(e) =>
                                setData('file', e.target.files?.[0] ?? null)
                            }
                            aria-invalid={!!errors.file}
                        />
                        {errors.file && (
                            <p className="text-xs text-destructive">
                                {errors.file}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                        >
                            Annuler
                        </Button>
                        <Button type="submit" disabled={processing}>
                            <UploadIcon className="size-4" />
                            {processing ? 'Envoi…' : 'Uploader'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}

export default function DocumentsIndex({ project, documents, can }: Props) {
    function handleDelete(doc: Document) {
        if (!confirm(`Supprimer le document "${doc.name}" ?`)) {
            return;
        }

        router.delete(`/projects/${project.id}/documents/${doc.id}`, {
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head title={`Documents — ${project.name}`} />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Documents"
                    description={project.name}
                    actions={
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" asChild>
                                <Link href={`/projects/${project.id}`}>
                                    ← Retour au projet
                                </Link>
                            </Button>
                            {can.upload && <UploadForm project={project} />}
                        </div>
                    }
                />

                {documents.data.length === 0 ? (
                    <EmptyState
                        icon={FileTextIcon}
                        title="Aucun document"
                        description="Uploadez le premier document de ce projet."
                    />
                ) : (
                    <div className="overflow-hidden rounded-xl border">
                        <table className="w-full text-sm">
                            <thead className="border-b bg-muted/40">
                                <tr>
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                        Nom
                                    </th>
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                        Type
                                    </th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">
                                        Taille
                                    </th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">
                                        Ajouté par
                                    </th>
                                    <th className="px-4 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {documents.data.map((doc) => (
                                    <tr
                                        key={doc.id}
                                        className="hover:bg-muted/30"
                                    >
                                        <td className="px-4 py-3">
                                            <a
                                                href={doc.url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="flex items-center gap-2 font-medium hover:underline"
                                            >
                                                <FileTextIcon className="size-4 shrink-0 text-muted-foreground" />
                                                {doc.name}
                                            </a>
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge variant="secondary">
                                                {doc.type.label}
                                            </Badge>
                                        </td>
                                        <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                                            {doc.formatted_size ?? '—'}
                                        </td>
                                        <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                                            {doc.uploader?.name ?? '—'}
                                        </td>
                                        <td className="px-4 py-3">
                                            {doc.can?.delete && (
                                                <div className="flex justify-end">
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="text-destructive hover:text-destructive"
                                                        onClick={() =>
                                                            handleDelete(doc)
                                                        }
                                                        aria-label="Supprimer"
                                                    >
                                                        <Trash2Icon className="size-4" />
                                                    </Button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {documents.last_page > 1 && (
                            <div className="flex items-center justify-between border-t px-4 py-3">
                                <p className="text-sm text-muted-foreground">
                                    {documents.from}–{documents.to} sur{' '}
                                    {documents.total}
                                </p>
                                <div className="flex gap-1">
                                    {documents.links.map((link) => (
                                        <Button
                                            key={link.label}
                                            size="sm"
                                            variant={
                                                link.active
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            disabled={!link.url}
                                            asChild={!!link.url}
                                        >
                                            {link.url ? (
                                                <Link
                                                    href={link.url}
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
                                            ) : (
                                                <span
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
                                            )}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}

DocumentsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Projets', href: '/projects' },
    ],
};
