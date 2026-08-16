import { Head, Link, router } from '@inertiajs/react';
import { ClipboardListIcon, PlusIcon } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { PriorityBadge } from '@/components/priority-badge';
import { StatusBadge } from '@/components/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Paginated, Task } from '@/types';

type Props = {
    tasks: Paginated<Task>;
    can: { create: boolean };
};

export default function TasksIndex({ tasks, can }: Props) {
    return (
        <>
            <Head title="Tâches" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Tâches"
                    description={`${tasks.total} tâche${tasks.total > 1 ? 's' : ''}`}
                    actions={
                        can.create && (
                            <Button asChild>
                                <Link href="/tasks/create">
                                    <PlusIcon className="size-4" />
                                    Nouvelle tâche
                                </Link>
                            </Button>
                        )
                    }
                />

                {tasks.data.length === 0 ? (
                    <EmptyState
                        icon={ClipboardListIcon}
                        title="Aucune tâche"
                        description="Créez votre première tâche."
                        action={can.create && (
                            <Button asChild>
                                <Link href="/tasks/create">
                                    <PlusIcon className="size-4" /> Nouvelle tâche
                                </Link>
                            </Button>
                        )}
                    />
                ) : (
                    <div className="overflow-hidden rounded-xl border">
                        <table className="w-full text-sm">
                            <thead className="border-b bg-muted/40">
                                <tr>
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tâche</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">Projet</th>
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Statut</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">Assigné à</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">Échéance</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {tasks.data.map((task) => (
                                    <tr key={task.id} className="hover:bg-muted/30">
                                        <td className="px-4 py-3">
                                            <Link href={`/tasks/${task.id}`} className="flex items-center gap-2 hover:underline">
                                                <PriorityBadge priority={task.priority} showLabel={false} />
                                                <span className={cn('font-medium', task.status.value === 'done' && 'line-through text-muted-foreground')}>
                                                    {task.title}
                                                </span>
                                                {task.is_overdue && (
                                                    <Badge variant="destructive" className="text-xs">Retard</Badge>
                                                )}
                                            </Link>
                                        </td>
                                        <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                                            {(task as any).project?.name ?? '—'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={task.status} size="sm" />
                                        </td>
                                        <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                                            {task.assignee?.name ?? '—'}
                                        </td>
                                        <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                                            {task.due_date
                                                ? new Date(task.due_date).toLocaleDateString('fr-FR')
                                                : '—'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {tasks.last_page > 1 && (
                            <div className="flex items-center justify-between border-t px-4 py-3">
                                <p className="text-sm text-muted-foreground">
                                    {tasks.from}–{tasks.to} sur {tasks.total}
                                </p>
                                <div className="flex gap-1">
                                    {tasks.links.map((link) => (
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
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}

TasksIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Tâches',    href: '/tasks' },
    ],
};
