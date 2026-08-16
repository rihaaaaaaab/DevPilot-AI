import { Head, Link, router, useForm } from '@inertiajs/react';
import { PencilIcon, SendIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { PriorityBadge } from '@/components/priority-badge';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Task } from '@/types';

type Props = {
    task: Task;
    can: { update: boolean; delete: boolean; create_comment: boolean };
};

export default function TaskShow({ task, can }: Props) {
    const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
    const [editContent, setEditContent] = useState('');

    const commentForm = useForm({ task_id: task.id, content: '' });

    function submitComment(e: React.FormEvent) {
        e.preventDefault();
        commentForm.post(`/tasks/${task.id}/comments`, {
            preserveScroll: true,
            onSuccess: () => commentForm.reset('content'),
        });
    }

    function startEdit(id: number, content: string) {
        setEditingCommentId(id);
        setEditContent(content);
    }

    function saveEdit(commentId: number) {
        router.patch(`/tasks/${task.id}/comments/${commentId}`, { content: editContent }, {
            preserveScroll: true,
            onSuccess: () => setEditingCommentId(null),
        });
    }

    function deleteTask() {
        if (!confirm(`Supprimer la tâche "${task.title}" ?`)) return;
        router.delete(`/tasks/${task.id}`);
    }

    function deleteComment(commentId: number) {
        if (!confirm('Supprimer ce commentaire ?')) return;
        router.delete(`/tasks/${task.id}/comments/${commentId}`, { preserveScroll: true });
    }

    const comments = task.comments ?? [];

    return (
        <>
            <Head title={task.title} />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={task.title}
                    description={(task as any).project?.name}
                    actions={
                        <div className="flex gap-2">
                            {can.update && (
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={`/tasks/${task.id}/edit`}>
                                        <PencilIcon className="size-4" />Modifier
                                    </Link>
                                </Button>
                            )}
                            {can.delete && (
                                <Button variant="destructive" size="sm" onClick={deleteTask}>
                                    <Trash2Icon className="size-4" />Supprimer
                                </Button>
                            )}
                        </div>
                    }
                />

                <div className="grid gap-6 md:grid-cols-3">
                    {/* ── Détails ── */}
                    <Card className="md:col-span-1 h-fit">
                        <CardHeader><CardTitle className="text-sm">Détails</CardTitle></CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Statut</span>
                                <StatusBadge status={task.status} />
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Priorité</span>
                                <PriorityBadge priority={task.priority} />
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Assigné à</span>
                                <span className="font-medium">{task.assignee?.name ?? '—'}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Échéance</span>
                                <span className={task.is_overdue ? 'font-medium text-destructive' : 'font-medium'}>
                                    {task.due_date ? new Date(task.due_date).toLocaleDateString('fr-FR') : '—'}
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* ── Description + Commentaires ── */}
                    <div className="space-y-6 md:col-span-2">
                        {task.description && (
                            <Card>
                                <CardHeader><CardTitle className="text-sm">Description</CardTitle></CardHeader>
                                <CardContent>
                                    <p className="whitespace-pre-wrap text-sm">{task.description}</p>
                                </CardContent>
                            </Card>
                        )}

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Commentaires ({comments.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {comments.map((c) => (
                                    <div key={c.id} className="flex gap-3">
                                        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                            {c.user?.name.charAt(0) ?? '?'}
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-medium">{c.user?.name}</span>
                                                <span className="text-xs text-muted-foreground">
                                                    {new Date(c.created_at).toLocaleDateString('fr-FR')}
                                                </span>
                                            </div>
                                            {editingCommentId === c.id ? (
                                                <div className="space-y-2">
                                                    <textarea
                                                        rows={3}
                                                        className="border-input focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                                                        value={editContent}
                                                        onChange={(e) => setEditContent(e.target.value)}
                                                    />
                                                    <div className="flex gap-2">
                                                        <Button size="sm" onClick={() => saveEdit(c.id)}>Sauvegarder</Button>
                                                        <Button size="sm" variant="ghost" onClick={() => setEditingCommentId(null)}>Annuler</Button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <p className="text-sm">{c.content}</p>
                                            )}
                                            {c.can?.update && editingCommentId !== c.id && (
                                                <div className="flex gap-2">
                                                    <button onClick={() => startEdit(c.id, c.content)} className="text-xs text-muted-foreground hover:text-foreground">Modifier</button>
                                                    {c.can?.delete && (
                                                        <button onClick={() => deleteComment(c.id)} className="text-xs text-destructive hover:underline">Supprimer</button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}

                                {can.create_comment && (
                                    <form onSubmit={submitComment} className="flex gap-2 pt-2">
                                        <textarea
                                            rows={2}
                                            className="border-input focus-visible:border-ring focus-visible:ring-ring/50 flex-1 rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] resize-none"
                                            placeholder="Ajouter un commentaire…"
                                            value={commentForm.data.content}
                                            onChange={(e) => commentForm.setData('content', e.target.value)}
                                        />
                                        <Button type="submit" size="icon" disabled={commentForm.processing || !commentForm.data.content.trim()}>
                                            <SendIcon className="size-4" />
                                        </Button>
                                    </form>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}

TaskShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Tâches',    href: '/tasks' },
    ],
};
