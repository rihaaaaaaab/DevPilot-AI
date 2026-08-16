import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    BotIcon,
    CalendarIcon,
    ClipboardListIcon,
    FileTextIcon,
    InfoIcon,
    KanbanIcon,
    PencilIcon,
    PlusIcon,
    Trash2Icon,
    UsersIcon,
    VideoIcon,
} from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { PriorityBadge } from '@/components/priority-badge';
import { StatusBadge } from '@/components/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { Document, Meeting, Project, Task } from '@/types';

type Tab = 'info' | 'tasks' | 'documents' | 'meetings' | 'ai';

type Props = {
    project: Project;
    can: {
        update: boolean;
        delete: boolean;
        create_task: boolean;
        upload_document: boolean;
        create_meeting: boolean;
        ai_generate: boolean;
    };
};

const tabs: { key: Tab; label: string; icon: React.ElementType }[] = [
    { key: 'info',      label: 'Informations', icon: InfoIcon },
    { key: 'tasks',     label: 'Tâches',       icon: ClipboardListIcon },
    { key: 'documents', label: 'Documents',    icon: FileTextIcon },
    { key: 'meetings',  label: 'Réunions',     icon: VideoIcon },
    { key: 'ai',        label: 'IA',           icon: BotIcon },
];

// ── Onglet Infos ─────────────────────────────────────────────────────────────

function InfoTab({ project }: { project: Project }) {
    return (
        <div className="grid gap-6 md:grid-cols-2">
            <Card>
                <CardHeader><CardTitle className="text-sm">Détails</CardTitle></CardHeader>
                <CardContent className="space-y-3 text-sm">
                    <Row label="Client" value={project.client?.company_name ?? '—'} />
                    <Row label="Statut" value={<StatusBadge status={project.status} />} />
                    <Row label="Priorité" value={<PriorityBadge priority={project.priority} />} />
                    <Row label="Budget" value={`${Number(project.budget).toLocaleString('fr-FR')} €`} />
                    <Row label="Début" value={project.start_date ? new Date(project.start_date).toLocaleDateString('fr-FR') : '—'} />
                    <Row label="Fin prévue" value={project.end_date ? new Date(project.end_date).toLocaleDateString('fr-FR') : '—'} />
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle className="text-sm">Progression</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <div className="mb-2 flex justify-between text-sm">
                            <span className="text-muted-foreground">Avancement global</span>
                            <span className="font-semibold">{project.progress}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${project.progress}%` }} />
                        </div>
                    </div>

                    {project.description && (
                        <div>
                            <p className="mb-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Description</p>
                            <p className="whitespace-pre-wrap text-sm">{project.description}</p>
                        </div>
                    )}

                    {project.users && project.users.length > 0 && (
                        <div>
                            <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">Équipe</p>
                            <div className="flex flex-wrap gap-2">
                                {project.users.map((u) => (
                                    <div key={u.id} className="flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs">
                                        <UsersIcon className="size-3 text-muted-foreground" />
                                        {u.name}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between">
            <span className="text-muted-foreground">{label}</span>
            <span className="font-medium">{value}</span>
        </div>
    );
}

// ── Onglet Tâches ─────────────────────────────────────────────────────────────

function TasksTab({ project, canCreate }: { project: Project; canCreate: boolean }) {
    const tasks = project.tasks ?? [];

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{tasks.length} tâche{tasks.length > 1 ? 's' : ''}</p>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={`/projects/${project.id}/tasks`}>
                            <KanbanIcon className="size-4" />Vue Kanban
                        </Link>
                    </Button>
                    {canCreate && (
                        <Button size="sm" asChild>
                            <Link href={`/tasks/create?project_id=${project.id}`}>
                                <PlusIcon className="size-4" />Nouvelle tâche
                            </Link>
                        </Button>
                    )}
                </div>
            </div>

            {tasks.length === 0 ? (
                <EmptyState icon={ClipboardListIcon} title="Aucune tâche" description="Créez la première tâche de ce projet." />
            ) : (
                <div className="divide-y divide-border rounded-xl border">
                    {tasks.map((task) => (
                        <TaskRow key={task.id} task={task} projectId={project.id} />
                    ))}
                </div>
            )}
        </div>
    );
}

function TaskRow({ task, projectId }: { task: Task; projectId: number }) {
    return (
        <Link href={`/tasks/${task.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30">
            <div className="flex-1 min-w-0">
                <p className={cn('text-sm font-medium truncate', task.status.value === 'done' && 'line-through text-muted-foreground')}>
                    {task.title}
                </p>
                {task.assignee && (
                    <p className="text-xs text-muted-foreground">{task.assignee.name}</p>
                )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
                {task.is_overdue && (
                    <Badge variant="destructive" className="text-xs">En retard</Badge>
                )}
                <PriorityBadge priority={task.priority} showLabel={false} />
                <StatusBadge status={task.status} size="sm" />
                {task.due_date && (
                    <span className="hidden text-xs text-muted-foreground lg:block">
                        {new Date(task.due_date).toLocaleDateString('fr-FR')}
                    </span>
                )}
            </div>
        </Link>
    );
}

// ── Onglet Documents ──────────────────────────────────────────────────────────

function DocumentsTab({ project, canUpload }: { project: Project; canUpload: boolean }) {
    const documents = (project as any).documents ?? [];

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{documents.length} document{documents.length > 1 ? 's' : ''}</p>
                {canUpload && (
                    <Button size="sm" asChild>
                        <Link href={`/projects/${project.id}/documents`}>
                            <PlusIcon className="size-4" />Uploader
                        </Link>
                    </Button>
                )}
            </div>

            {documents.length === 0 ? (
                <EmptyState icon={FileTextIcon} title="Aucun document" description="Uploadez le premier document de ce projet." />
            ) : (
                <div className="divide-y divide-border rounded-xl border">
                    {(documents as Document[]).map((doc) => (
                        <div key={doc.id} className="flex items-center gap-3 px-4 py-3">
                            <FileTextIcon className="size-4 shrink-0 text-muted-foreground" />
                            <div className="min-w-0 flex-1">
                                <a href={doc.url} target="_blank" rel="noreferrer" className="text-sm font-medium hover:underline">
                                    {doc.name}
                                </a>
                                <p className="text-xs text-muted-foreground">
                                    {doc.type.label} · {doc.formatted_size ?? '—'} · {doc.uploader?.name}
                                </p>
                            </div>
                            {doc.can?.delete && (
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="shrink-0 text-destructive hover:text-destructive"
                                    onClick={() => {
                                        if (confirm('Supprimer ce document ?')) {
                                            router.delete(`/projects/${project.id}/documents/${doc.id}`);
                                        }
                                    }}
                                >
                                    <Trash2Icon className="size-4" />
                                </Button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// ── Onglet Réunions ───────────────────────────────────────────────────────────

function MeetingsTab({ project, canCreate }: { project: Project; canCreate: boolean }) {
    const meetings = (project as any).meetings ?? [];

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{meetings.length} réunion{meetings.length > 1 ? 's' : ''}</p>
                {canCreate && (
                    <Button size="sm" asChild>
                        <Link href={`/projects/${project.id}/meetings/create`}>
                            <PlusIcon className="size-4" />Nouvelle réunion
                        </Link>
                    </Button>
                )}
            </div>

            {meetings.length === 0 ? (
                <EmptyState icon={VideoIcon} title="Aucune réunion" description="Planifiez la première réunion de ce projet." />
            ) : (
                <div className="divide-y divide-border rounded-xl border">
                    {(meetings as Meeting[]).map((meeting) => (
                        <Link key={meeting.id} href={`/projects/${project.id}/meetings/${meeting.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30">
                            <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium truncate">{meeting.subject}</p>
                                <p className="text-xs text-muted-foreground">
                                    {new Date(meeting.meeting_date).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}
                                    {meeting.organizer && ` · ${meeting.organizer.name}`}
                                </p>
                            </div>
                            {meeting.decisions && (
                                <Badge variant="secondary" className="shrink-0 text-xs">Décisions</Badge>
                            )}
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}

// ── Page principale ───────────────────────────────────────────────────────────

export default function ProjectShow({ project, can }: Props) {
    const [activeTab, setActiveTab] = useState<Tab>('info');

    function handleDelete() {
        if (!confirm(`Supprimer le projet "${project.name}" ? Cette action est irréversible.`)) return;
        router.delete(`/projects/${project.id}`);
    }

    return (
        <>
            <Head title={project.name} />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={project.name}
                    description={project.client?.company_name}
                    actions={
                        <div className="flex gap-2">
                            {can.update && (
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={`/projects/${project.id}/edit`}>
                                        <PencilIcon className="size-4" />Modifier
                                    </Link>
                                </Button>
                            )}
                            {can.delete && (
                                <Button variant="destructive" size="sm" onClick={handleDelete}>
                                    <Trash2Icon className="size-4" />Supprimer
                                </Button>
                            )}
                        </div>
                    }
                />

                {/* ── Onglets ── */}
                <div className="border-b">
                    <nav className="-mb-px flex gap-1 overflow-x-auto" aria-label="Onglets projet">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={cn(
                                        'flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors',
                                        activeTab === tab.key
                                            ? 'border-primary text-foreground'
                                            : 'border-transparent text-muted-foreground hover:text-foreground',
                                    )}
                                    aria-selected={activeTab === tab.key}
                                >
                                    <Icon className="size-4" />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* ── Contenu de l'onglet actif ── */}
                <div>
                    {activeTab === 'info'      && <InfoTab project={project} />}
                    {activeTab === 'tasks'     && <TasksTab project={project} canCreate={can.create_task} />}
                    {activeTab === 'documents' && <DocumentsTab project={project} canUpload={can.upload_document} />}
                    {activeTab === 'meetings'  && <MeetingsTab project={project} canCreate={can.create_meeting} />}
                    {activeTab === 'ai'        && (
                        <div className="flex flex-col items-center gap-4">
                            <p className="text-sm text-muted-foreground">Générations IA disponibles sur cette page.</p>
                            {can.ai_generate && (
                                <Button asChild>
                                    <Link href={`/projects/${project.id}/ai`}>
                                        <BotIcon className="size-4" />Ouvrir le module IA
                                    </Link>
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

ProjectShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Projets',   href: '/projects' },
    ],
};
