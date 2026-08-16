import { Head, Link, useForm } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type {
    Client,
    ProjectPriority,
    ProjectStatus,
    UserSummary,
} from '@/types';

type Props = {
    clients: Client[];
    members: UserSummary[];
};

const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
    { value: 'draft', label: 'Brouillon' },
    { value: 'in_progress', label: 'En cours' },
    { value: 'on_hold', label: 'En pause' },
    { value: 'completed', label: 'Terminé' },
    { value: 'cancelled', label: 'Annulé' },
];

const PRIORITY_OPTIONS: { value: ProjectPriority; label: string }[] = [
    { value: 'low', label: 'Basse' },
    { value: 'medium', label: 'Moyenne' },
    { value: 'high', label: 'Haute' },
    { value: 'urgent', label: 'Urgente' },
];

export default function ProjectCreate({ clients, members }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        client_id: '',
        name: '',
        description: '',
        status: 'draft' as ProjectStatus,
        priority: 'medium' as ProjectPriority,
        budget: '0',
        start_date: '',
        end_date: '',
        progress: '0',
        user_ids: [] as number[],
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post('/projects');
    }

    function toggleMember(id: number) {
        setData(
            'user_ids',
            data.user_ids.includes(id)
                ? data.user_ids.filter((uid) => uid !== id)
                : [...data.user_ids, id],
        );
    }

    return (
        <>
            <Head title="Nouveau projet" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Nouveau projet"
                    actions={
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/projects">Annuler</Link>
                        </Button>
                    }
                />

                <form
                    onSubmit={handleSubmit}
                    className="mx-auto w-full max-w-2xl space-y-6"
                >
                    {/* Client */}
                    <div className="space-y-1.5">
                        <Label htmlFor="client_id">Client *</Label>
                        <Select
                            value={data.client_id}
                            onValueChange={(v) => setData('client_id', v)}
                        >
                            <SelectTrigger
                                id="client_id"
                                className="w-full"
                                aria-invalid={!!errors.client_id}
                            >
                                <SelectValue placeholder="Sélectionner un client" />
                            </SelectTrigger>
                            <SelectContent>
                                {clients.map((c) => (
                                    <SelectItem key={c.id} value={String(c.id)}>
                                        {c.company_name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.client_id && (
                            <p className="text-xs text-destructive">
                                {errors.client_id}
                            </p>
                        )}
                    </div>

                    {/* Nom */}
                    <div className="space-y-1.5">
                        <Label htmlFor="name">Nom du projet *</Label>
                        <Input
                            id="name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            aria-invalid={!!errors.name}
                        />
                        {errors.name && (
                            <p className="text-xs text-destructive">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    {/* Description */}
                    <div className="space-y-1.5">
                        <Label htmlFor="description">Description</Label>
                        <textarea
                            id="description"
                            rows={4}
                            className="w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                            value={data.description}
                            onChange={(e) =>
                                setData('description', e.target.value)
                            }
                        />
                    </div>

                    {/* Statut + Priorité */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="status">Statut *</Label>
                            <Select
                                value={data.status}
                                onValueChange={(v) =>
                                    setData('status', v as ProjectStatus)
                                }
                            >
                                <SelectTrigger id="status" className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {STATUS_OPTIONS.map((o) => (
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
                        <div className="space-y-1.5">
                            <Label htmlFor="priority">Priorité *</Label>
                            <Select
                                value={data.priority}
                                onValueChange={(v) =>
                                    setData('priority', v as ProjectPriority)
                                }
                            >
                                <SelectTrigger id="priority" className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {PRIORITY_OPTIONS.map((o) => (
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

                    {/* Budget */}
                    <div className="space-y-1.5">
                        <Label htmlFor="budget">Budget (€) *</Label>
                        <Input
                            id="budget"
                            type="number"
                            min="0"
                            step="0.01"
                            value={data.budget}
                            onChange={(e) => setData('budget', e.target.value)}
                            aria-invalid={!!errors.budget}
                        />
                        {errors.budget && (
                            <p className="text-xs text-destructive">
                                {errors.budget}
                            </p>
                        )}
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="start_date">Date de début</Label>
                            <Input
                                id="start_date"
                                type="date"
                                value={data.start_date}
                                onChange={(e) =>
                                    setData('start_date', e.target.value)
                                }
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="end_date">Date de fin</Label>
                            <Input
                                id="end_date"
                                type="date"
                                value={data.end_date}
                                onChange={(e) =>
                                    setData('end_date', e.target.value)
                                }
                                aria-invalid={!!errors.end_date}
                            />
                            {errors.end_date && (
                                <p className="text-xs text-destructive">
                                    {errors.end_date}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Membres */}
                    {members.length > 0 && (
                        <div className="space-y-1.5">
                            <Label>Membres de l'équipe</Label>
                            <div className="flex flex-wrap gap-2">
                                {members.map((m) => {
                                    const selected = data.user_ids.includes(
                                        m.id,
                                    );

                                    return (
                                        <button
                                            key={m.id}
                                            type="button"
                                            onClick={() => toggleMember(m.id)}
                                            className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors ${
                                                selected
                                                    ? 'border-primary bg-primary text-primary-foreground'
                                                    : 'hover:bg-muted'
                                            }`}
                                        >
                                            {m.name}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                        <Button type="button" variant="outline" asChild>
                            <Link href="/projects">Annuler</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Création…' : 'Créer le projet'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

ProjectCreate.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Projets', href: '/projects' },
        { title: 'Nouveau', href: '/projects/create' },
    ],
};
