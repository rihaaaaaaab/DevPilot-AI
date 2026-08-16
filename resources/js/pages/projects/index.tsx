import { Head, Link, router } from '@inertiajs/react';
import { BriefcaseIcon, PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { PriorityBadge } from '@/components/priority-badge';
import { StatusBadge } from '@/components/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { Paginated, Project, ProjectPriority, ProjectStatus } from '@/types';

type Props = {
    projects: Paginated<Project>;
    filters: { status?: string; priority?: string };
    can: { create: boolean };
};

const statusOptions: { value: ProjectStatus | 'all'; label: string }[] = [
    { value: 'all',         label: 'Tous les statuts' },
    { value: 'draft',       label: 'Brouillon' },
    { value: 'in_progress', label: 'En cours' },
    { value: 'on_hold',     label: 'En pause' },
    { value: 'completed',   label: 'Terminé' },
    { value: 'cancelled',   label: 'Annulé' },
];

const priorityOptions: { value: ProjectPriority | 'all'; label: string }[] = [
    { value: 'all',    label: 'Toutes les priorités' },
    { value: 'low',    label: 'Basse' },
    { value: 'medium', label: 'Moyenne' },
    { value: 'high',   label: 'Haute' },
    { value: 'urgent', label: 'Urgente' },
];

export default function ProjectsIndex({ projects, filters, can }: Props) {
    const [status, setStatus]     = useState(filters.status ?? 'all');
    const [priority, setPriority] = useState(filters.priority ?? 'all');

    function applyFilters(newStatus: string, newPriority: string) {
        router.get(
            '/projects',
            {
                ...(newStatus !== 'all' && { status: newStatus }),
                ...(newPriority !== 'all' && { priority: newPriority }),
            },
            { preserveState: true, replace: true },
        );
    }

    function handleStatusChange(val: string) {
        setStatus(val);
        applyFilters(val, priority);
    }

    function handlePriorityChange(val: string) {
        setPriority(val);
        applyFilters(status, val);
    }

    return (
        <>
            <Head title="Projets" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Projets"
                    description={`${projects.total} projet${projects.total > 1 ? 's' : ''}`}
                    actions={
                        can.create && (
                            <Button asChild>
                                <Link href="/projects/create">
                                    <PlusIcon className="size-4" />
                                    Nouveau projet
                                </Link>
                            </Button>
                        )
                    }
                />

                {/* ── Filtres ── */}
                <div className="flex flex-wrap gap-3">
                    <Select value={status} onValueChange={handleStatusChange}>
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder="Statut" />
                        </SelectTrigger>
                        <SelectContent>
                            {statusOptions.map((o) => (
                                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={priority} onValueChange={handlePriorityChange}>
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder="Priorité" />
                        </SelectTrigger>
                        <SelectContent>
                            {priorityOptions.map((o) => (
                                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {(status !== 'all' || priority !== 'all') && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => { setStatus('all'); setPriority('all'); applyFilters('all', 'all'); }}
                        >
                            Réinitialiser
                        </Button>
                    )}
                </div>

                {/* ── Grille de projets ── */}
                {projects.data.length === 0 ? (
                    <EmptyState
                        icon={BriefcaseIcon}
                        title="Aucun projet"
                        description="Aucun projet ne correspond aux filtres sélectionnés."
                        action={can.create && (
                            <Button asChild>
                                <Link href="/projects/create">
                                    <PlusIcon className="size-4" /> Nouveau projet
                                </Link>
                            </Button>
                        )}
                    />
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {projects.data.map((project) => (
                            <Link key={project.id} href={`/projects/${project.id}`}>
                                <Card className="h-full cursor-pointer transition-shadow hover:shadow-md">
                                    <CardContent className="flex flex-col gap-3 pt-6">
                                        {/* Header */}
                                        <div className="flex items-start justify-between gap-2">
                                            <h3 className="font-semibold leading-snug line-clamp-2">{project.name}</h3>
                                            <PriorityBadge priority={project.priority} showLabel={false} />
                                        </div>

                                        {/* Client */}
                                        {project.client && (
                                            <p className="text-xs text-muted-foreground">{project.client.company_name}</p>
                                        )}

                                        {/* Statut */}
                                        <StatusBadge status={project.status} />

                                        {/* Progress bar */}
                                        <div>
                                            <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                                                <span>Progression</span>
                                                <span>{project.progress}%</span>
                                            </div>
                                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                                                <div
                                                    className="h-full rounded-full bg-primary transition-all"
                                                    style={{ width: `${project.progress}%` }}
                                                />
                                            </div>
                                        </div>

                                        {/* Footer */}
                                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                                            <span>
                                                {project.tasks_count ?? 0} tâche{(project.tasks_count ?? 0) > 1 ? 's' : ''}
                                            </span>
                                            {project.end_date && (
                                                <span>
                                                    Échéance : {new Date(project.end_date).toLocaleDateString('fr-FR')}
                                                </span>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {projects.last_page > 1 && (
                    <div className="flex justify-center gap-1">
                        {projects.links.map((link) => (
                            <Button
                                key={link.label}
                                size="sm"
                                variant={link.active ? 'default' : 'outline'}
                                disabled={!link.url}
                                asChild={!!link.url}
                            >
                                {link.url ? (
                                    <Link href={link.url} dangerouslySetInnerHTML={{ __html: link.label }} />
                                ) : (
                                    <span dangerouslySetInnerHTML={{ __html: link.label }} />
                                )}
                            </Button>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

ProjectsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Projets', href: '/projects' },
    ],
};
