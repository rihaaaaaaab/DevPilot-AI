import { Head, Link, useForm } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { TaskPriority, TaskStatus, UserSummary } from '@/types';

type ProjectOption = { id: number; name: string };

type Props = {
    projects: ProjectOption[];
    members: UserSummary[];
};

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
    { value: 'todo',        label: 'À faire' },
    { value: 'in_progress', label: 'En cours' },
    { value: 'in_review',   label: 'En révision' },
    { value: 'done',        label: 'Terminée' },
];

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
    { value: 'low',    label: 'Basse' },
    { value: 'medium', label: 'Moyenne' },
    { value: 'high',   label: 'Haute' },
    { value: 'urgent', label: 'Urgente' },
];

export default function TaskCreate({ projects, members }: Props) {
    const params = new URLSearchParams(window.location.search);

    const { data, setData, post, processing, errors } = useForm({
        project_id:  params.get('project_id') ?? '',
        assigned_to: '',
        title:       '',
        description: '',
        priority:    'medium' as TaskPriority,
        status:      (params.get('status') ?? 'todo') as TaskStatus,
        due_date:    '',
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post('/tasks');
    }

    return (
        <>
            <Head title="Nouvelle tâche" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Nouvelle tâche"
                    actions={
                        <Button variant="outline" size="sm" asChild>
                            <Link href={data.project_id ? `/projects/${data.project_id}` : '/tasks'}>
                                Annuler
                            </Link>
                        </Button>
                    }
                />

                <form onSubmit={handleSubmit} className="mx-auto w-full max-w-2xl space-y-6">
                    <div className="space-y-1.5">
                        <Label htmlFor="project_id">Projet *</Label>
                        <Select value={data.project_id} onValueChange={(v) => setData('project_id', v)}>
                            <SelectTrigger id="project_id" className="w-full" aria-invalid={!!errors.project_id}>
                                <SelectValue placeholder="Sélectionner un projet" />
                            </SelectTrigger>
                            <SelectContent>
                                {projects.map((p) => (
                                    <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.project_id && <p className="text-xs text-destructive">{errors.project_id}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="title">Titre *</Label>
                        <Input id="title" value={data.title} onChange={(e) => setData('title', e.target.value)} aria-invalid={!!errors.title} />
                        {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="description">Description</Label>
                        <textarea
                            id="description"
                            rows={4}
                            className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] resize-y"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="status">Statut *</Label>
                            <Select value={data.status} onValueChange={(v) => setData('status', v as TaskStatus)}>
                                <SelectTrigger id="status" className="w-full"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {STATUS_OPTIONS.map((o) => (
                                        <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="priority">Priorité *</Label>
                            <Select value={data.priority} onValueChange={(v) => setData('priority', v as TaskPriority)}>
                                <SelectTrigger id="priority" className="w-full"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {PRIORITY_OPTIONS.map((o) => (
                                        <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="assigned_to">Assigné à</Label>
                            <Select value={data.assigned_to} onValueChange={(v) => setData('assigned_to', v)}>
                                <SelectTrigger id="assigned_to" className="w-full">
                                    <SelectValue placeholder="Non assigné" />
                                </SelectTrigger>
                                <SelectContent>
                                    {members.map((m) => (
                                        <SelectItem key={m.id} value={String(m.id)}>{m.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="due_date">Date d'échéance</Label>
                            <Input id="due_date" type="date" value={data.due_date} onChange={(e) => setData('due_date', e.target.value)} aria-invalid={!!errors.due_date} />
                            {errors.due_date && <p className="text-xs text-destructive">{errors.due_date}</p>}
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <Button type="button" variant="outline" asChild>
                            <Link href={data.project_id ? `/projects/${data.project_id}` : '/tasks'}>Annuler</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Création…' : 'Créer la tâche'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

TaskCreate.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Tâches',    href: '/tasks' },
        { title: 'Nouvelle',  href: '/tasks/create' },
    ],
};
