import { Head, Link, router } from '@inertiajs/react';
import { ClipboardListIcon, PlusIcon } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { PriorityBadge } from '@/components/priority-badge';
import { StatusBadge } from '@/components/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Project, Task, TaskStatus } from '@/types';

type Props = {
    project: Project;
    tasks: Task[];
    can: { create: boolean };
};

type Column = { key: TaskStatus; label: string; color: string };

const COLUMNS: Column[] = [
    { key: 'todo',       label: 'À faire',      color: 'border-t-gray-400' },
    { key: 'in_progress', label: 'En cours',    color: 'border-t-blue-500' },
    { key: 'in_review',  label: 'En révision',  color: 'border-t-yellow-500' },
    { key: 'done',       label: 'Terminé',      color: 'border-t-green-500' },
];

// ── Carte de tâche draggable ──────────────────────────────────────────────────

function TaskCard({ task }: { task: Task }) {
    function handleDragStart(e: React.DragEvent) {
        e.dataTransfer.setData('text/plain', String(task.id));
        e.dataTransfer.effectAllowed = 'move';
    }

    return (
        <div
            draggable
            onDragStart={handleDragStart}
            className="group cursor-grab rounded-lg border bg-card p-3 shadow-xs transition-shadow hover:shadow-md active:cursor-grabbing active:opacity-75"
        >
            <Link href={`/tasks/${task.id}`} className="block space-y-2" onClick={(e) => e.stopPropagation()}>
                <p className={cn(
                    'text-sm font-medium leading-snug',
                    task.status.value === 'done' && 'line-through text-muted-foreground',
                )}>
                    {task.title}
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                    <PriorityBadge priority={task.priority} showLabel={false} />
                    {task.is_overdue && (
                        <Badge variant="destructive" className="px-1 py-0 text-[10px]">Retard</Badge>
                    )}
                    {task.due_date && (
                        <span className="text-[10px] text-muted-foreground">
                            {new Date(task.due_date).toLocaleDateString('fr-FR')}
                        </span>
                    )}
                </div>

                {task.assignee && (
                    <div className="flex items-center gap-1.5">
                        <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                            {task.assignee.name.charAt(0)}
                        </div>
                        <span className="text-xs text-muted-foreground truncate">{task.assignee.name}</span>
                    </div>
                )}

                {(task.comments_count ?? 0) > 0 && (
                    <p className="text-[10px] text-muted-foreground">
                        {task.comments_count} commentaire{(task.comments_count ?? 0) > 1 ? 's' : ''}
                    </p>
                )}
            </Link>
        </div>
    );
}

// ── Colonne kanban ────────────────────────────────────────────────────────────

function KanbanColumn({
    column,
    tasks,
    onDrop,
    canCreate,
    projectId,
}: {
    column: Column;
    tasks: Task[];
    onDrop: (taskId: number, status: TaskStatus) => void;
    canCreate: boolean;
    projectId: number;
}) {
    const [isDragOver, setIsDragOver] = useState(false);
    const dragCounter = useRef(0);

    function handleDragOver(e: React.DragEvent) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }

    function handleDragEnter(e: React.DragEvent) {
        e.preventDefault();
        dragCounter.current++;
        setIsDragOver(true);
    }

    function handleDragLeave() {
        dragCounter.current--;
        if (dragCounter.current === 0) setIsDragOver(false);
    }

    function handleDrop(e: React.DragEvent) {
        e.preventDefault();
        dragCounter.current = 0;
        setIsDragOver(false);
        const taskId = Number(e.dataTransfer.getData('text/plain'));
        if (taskId) onDrop(taskId, column.key);
    }

    return (
        <div
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
                'flex min-h-[24rem] w-72 shrink-0 flex-col gap-2 rounded-xl border border-t-4 bg-muted/20 p-3 transition-colors',
                column.color,
                isDragOver && 'bg-primary/5 ring-2 ring-primary/30',
            )}
        >
            {/* En-tête colonne */}
            <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{column.label}</span>
                    <Badge variant="secondary" className="h-5 min-w-5 px-1.5 text-xs">
                        {tasks.length}
                    </Badge>
                </div>
                {canCreate && column.key === 'todo' && (
                    <Button size="icon" variant="ghost" className="size-7" asChild>
                        <Link href={`/tasks/create?project_id=${projectId}&status=${column.key}`}>
                            <PlusIcon className="size-4" />
                        </Link>
                    </Button>
                )}
            </div>

            {/* Cartes */}
            <div className="flex flex-col gap-2">
                {tasks.map((task) => (
                    <TaskCard key={task.id} task={task} />
                ))}
                {tasks.length === 0 && (
                    <p className="py-6 text-center text-xs text-muted-foreground">
                        Déposez une tâche ici
                    </p>
                )}
            </div>
        </div>
    );
}

// ── Page Kanban ───────────────────────────────────────────────────────────────

export default function ProjectTasks({ project, tasks, can }: Props) {
    const [localTasks, setLocalTasks] = useState<Task[]>(tasks);

    const handleDrop = useCallback((taskId: number, newStatus: TaskStatus) => {
        const task = localTasks.find((t) => t.id === taskId);
        if (!task || task.status.value === newStatus) return;

        // Mise à jour optimiste
        setLocalTasks((prev) =>
            prev.map((t) =>
                t.id === taskId
                    ? { ...t, status: { ...t.status, value: newStatus } }
                    : t,
            ),
        );

        // Requête PATCH vers le serveur
        router.patch(
            `/projects/${project.id}/tasks/${taskId}/status`,
            { status: newStatus },
            {
                preserveScroll: true,
                onError: () => setLocalTasks(tasks), // rollback on error
            },
        );
    }, [localTasks, tasks, project.id]);

    const tasksByStatus = COLUMNS.reduce<Record<TaskStatus, Task[]>>(
        (acc, col) => {
            acc[col.key] = localTasks.filter((t) => t.status.value === col.key);
            return acc;
        },
        { todo: [], in_progress: [], in_review: [], done: [] },
    );

    return (
        <>
            <Head title={`Kanban — ${project.name}`} />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={`Kanban — ${project.name}`}
                    description={`${localTasks.length} tâche${localTasks.length > 1 ? 's' : ''}`}
                    actions={
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" asChild>
                                <Link href={`/projects/${project.id}`}>← Retour au projet</Link>
                            </Button>
                            {can.create && (
                                <Button size="sm" asChild>
                                    <Link href={`/tasks/create?project_id=${project.id}`}>
                                        <PlusIcon className="size-4" />Nouvelle tâche
                                    </Link>
                                </Button>
                            )}
                        </div>
                    }
                />

                {localTasks.length === 0 ? (
                    <EmptyState
                        icon={ClipboardListIcon}
                        title="Aucune tâche"
                        description="Créez la première tâche de ce projet pour commencer le kanban."
                        action={can.create && (
                            <Button asChild>
                                <Link href={`/tasks/create?project_id=${project.id}`}>
                                    <PlusIcon className="size-4" />Nouvelle tâche
                                </Link>
                            </Button>
                        )}
                    />
                ) : (
                    <div className="overflow-x-auto pb-4">
                        <div className="flex gap-4" style={{ minWidth: 'max-content' }}>
                            {COLUMNS.map((col) => (
                                <KanbanColumn
                                    key={col.key}
                                    column={col}
                                    tasks={tasksByStatus[col.key]}
                                    onDrop={handleDrop}
                                    canCreate={can.create}
                                    projectId={project.id}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

ProjectTasks.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Projets',   href: '/projects' },
    ],
};
