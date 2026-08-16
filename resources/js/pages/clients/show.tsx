import { Head, Link, router } from '@inertiajs/react';
import { BuildingIcon, CalendarIcon, MailIcon, PencilIcon, PhoneIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { PriorityBadge } from '@/components/priority-badge';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Client, Project } from '@/types';

// Le ClientResource ne retourne pas les projets dans le type de base,
// on étend localement pour cette page.
type ClientWithProjects = Client & {
    projects?: (Project & { tasks_count?: number })[];
};

type Props = {
    client: ClientWithProjects;
    can: { update: boolean; delete: boolean };
};

export default function ClientShow({ client, can }: Props) {
    function handleDelete() {
        if (!confirm(`Supprimer le client "${client.company_name}" ? Cette action est irréversible.`)) return;
        router.delete(`/clients/${client.id}`);
    }

    const projects = client.projects ?? [];

    return (
        <>
            <Head title={client.company_name} />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={client.company_name}
                    description={`Contact : ${client.contact_name}`}
                    actions={
                        <div className="flex gap-2">
                            {can.update && (
                                <Button variant="outline" size="sm" onClick={() => router.visit(`/clients/${client.id}/edit`)}>
                                    <PencilIcon className="size-4" />
                                    Modifier
                                </Button>
                            )}
                            {can.delete && (
                                <Button variant="destructive" size="sm" onClick={handleDelete}>
                                    <Trash2Icon className="size-4" />
                                    Supprimer
                                </Button>
                            )}
                        </div>
                    }
                />

                <div className="grid gap-6 md:grid-cols-3">
                    {/* ── Fiche client ── */}
                    <Card className="md:col-span-1">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-sm">
                                <BuildingIcon className="size-4" />
                                Informations
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
                                {client.company_name.charAt(0).toUpperCase()}
                            </div>

                            <div className="space-y-2 pt-1">
                                <p className="font-medium">{client.company_name}</p>
                                <p className="text-muted-foreground">{client.contact_name}</p>

                                <a
                                    href={`mailto:${client.email}`}
                                    className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
                                >
                                    <MailIcon className="size-3.5" />
                                    {client.email}
                                </a>

                                {client.phone && (
                                    <a
                                        href={`tel:${client.phone}`}
                                        className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
                                    >
                                        <PhoneIcon className="size-3.5" />
                                        {client.phone}
                                    </a>
                                )}

                                {client.address && (
                                    <p className="text-muted-foreground">{client.address}</p>
                                )}
                            </div>

                            {client.description && (
                                <div className="border-t pt-3">
                                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-1">
                                        Description
                                    </p>
                                    <p className="text-sm whitespace-pre-wrap">{client.description}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* ── Projets associés ── */}
                    <div className="md:col-span-2 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="font-semibold">
                                Projets{' '}
                                <span className="ml-1 text-sm font-normal text-muted-foreground">
                                    ({projects.length})
                                </span>
                            </h2>
                            <Button variant="outline" size="sm" asChild>
                                <Link href={`/projects/create`}>
                                    Nouveau projet
                                </Link>
                            </Button>
                        </div>

                        {projects.length === 0 ? (
                            <EmptyState
                                icon={BuildingIcon}
                                title="Aucun projet"
                                description="Ce client n'a pas encore de projet associé."
                            />
                        ) : (
                            <div className="divide-y divide-border rounded-xl border">
                                {projects.map((project) => (
                                    <Link
                                        key={project.id}
                                        href={`/projects/${project.id}`}
                                        className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="font-medium truncate">{project.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {(project.tasks_count ?? 0)} tâche{(project.tasks_count ?? 0) > 1 ? 's' : ''}
                                                {project.end_date && (
                                                    <> · Échéance {new Date(project.end_date).toLocaleDateString('fr-FR')}</>
                                                )}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-2">
                                            {project.priority && (
                                                <PriorityBadge priority={project.priority} showLabel={false} />
                                            )}
                                            {project.status && (
                                                <StatusBadge status={project.status} size="sm" />
                                            )}
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

ClientShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Clients',   href: '/clients' },
    ],
};
