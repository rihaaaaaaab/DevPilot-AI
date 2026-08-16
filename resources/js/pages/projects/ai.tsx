import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    BotIcon,
    CalculatorIcon,
    CalendarClockIcon,
    ChevronDownIcon,
    ChevronUpIcon,
    ClockIcon,
    CopyIcon,
    FileTextIcon,
    LayoutListIcon,
    ListChecksIcon,
    PencilIcon,
    RotateCcwIcon,
    Trash2Icon,
    UsersRoundIcon,
    XIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import type { AiGeneration, AiGenerationType, Project } from '@/types';

type Props = {
    project: Project;
    generations: AiGeneration[];
    can: { generate: boolean };
};

const AI_TYPES: {
    value: AiGenerationType;
    label: string;
    description: string;
    icon: LucideIcon;
}[] = [
    {
        value: 'cahier_des_charges',
        label: 'Cahier des charges',
        description:
            'Générer un cahier des charges complet à partir de votre description.',
        icon: FileTextIcon,
    },
    {
        value: 'fonctionnalites',
        label: 'Fonctionnalités',
        description: 'Lister les fonctionnalités principales du projet.',
        icon: LayoutListIcon,
    },
    {
        value: 'user_stories',
        label: 'User Stories',
        description:
            'Créer des user stories structurées (As a… I want… So that…).',
        icon: UsersRoundIcon,
    },
    {
        value: 'taches',
        label: 'Tâches',
        description:
            'Transformer les User Stories du projet en tâches de développement.',
        icon: ListChecksIcon,
    },
    {
        value: 'estimation',
        label: 'Estimation',
        description: 'Estimer la durée et le coût du projet.',
        icon: CalculatorIcon,
    },
    {
        value: 'resume_reunion',
        label: 'Résumé de réunion',
        description:
            "Synthétiser les notes d'une réunion en décisions et actions.",
        icon: CalendarClockIcon,
    },
];

// ── Carte d'une génération passée ─────────────────────────────────────────────

function GenerationCard({
    gen,
    onReuse,
}: {
    gen: AiGeneration;
    projectId: number;
    onReuse: (gen: AiGeneration) => void;
}) {
    const [expanded, setExpanded] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editedContent, setEditedContent] = useState(gen.output_content);
    const [saving, setSaving] = useState(false);

    function copyToClipboard() {
        navigator.clipboard.writeText(gen.output_content).then(() => {
            toast.success('Copié dans le presse-papier');
        });
    }

    function handleDelete() {
        if (!confirm('Supprimer cette génération ?')) {
            return;
        }

        router.delete(`/ai-generations/${gen.id}`, { preserveScroll: true });
    }

    function startEditing() {
        setEditedContent(gen.output_content);
        setIsEditing(true);
    }

    function cancelEditing() {
        setIsEditing(false);
    }

    function saveEditing() {
        setSaving(true);
        router.patch(
            `/ai-generations/${gen.id}`,
            { output_content: editedContent },
            {
                preserveScroll: true,
                onSuccess: () => setIsEditing(false),
                onFinish: () => setSaving(false),
            },
        );
    }

    return (
        <Card>
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Badge variant="secondary">{gen.type.label}</Badge>
                            {gen.user && (
                                <span className="text-xs text-muted-foreground">
                                    par {gen.user.name}
                                </span>
                            )}
                        </div>
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            <ClockIcon className="size-3" />
                            {new Date(gen.created_at).toLocaleString('fr-FR', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                            })}
                        </p>
                    </div>
                    <div className="flex gap-1">
                        <Button
                            size="icon"
                            variant="ghost"
                            className="size-7"
                            onClick={copyToClipboard}
                            title="Copier"
                        >
                            <CopyIcon className="size-3.5" />
                        </Button>
                        <Button
                            size="icon"
                            variant="ghost"
                            className="size-7"
                            onClick={() => onReuse(gen)}
                            title="Relancer"
                        >
                            <RotateCcwIcon className="size-3.5" />
                        </Button>
                        {gen.can?.update && !isEditing && (
                            <Button
                                size="icon"
                                variant="ghost"
                                className="size-7"
                                onClick={startEditing}
                                title="Modifier"
                            >
                                <PencilIcon className="size-3.5" />
                            </Button>
                        )}
                        {gen.can?.delete && (
                            <Button
                                size="icon"
                                variant="ghost"
                                className="size-7 text-destructive hover:text-destructive"
                                onClick={handleDelete}
                                title="Supprimer"
                            >
                                <Trash2Icon className="size-3.5" />
                            </Button>
                        )}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-3">
                {/* Prompt */}
                <div>
                    <p className="mb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        Prompt
                    </p>
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                        {gen.input_prompt}
                    </p>
                </div>

                {/* Résultat */}
                <div>
                    <div className="mb-1 flex items-center justify-between">
                        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                            Résultat
                        </p>
                        {!isEditing && (
                            <button
                                onClick={() => setExpanded((e) => !e)}
                                className="flex items-center gap-1 text-xs text-primary hover:underline"
                            >
                                {expanded ? (
                                    <>
                                        <ChevronUpIcon className="size-3" />{' '}
                                        Réduire
                                    </>
                                ) : (
                                    <>
                                        <ChevronDownIcon className="size-3" />{' '}
                                        Voir tout
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                    {isEditing ? (
                        <div className="space-y-2">
                            <textarea
                                rows={10}
                                className="w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 font-sans text-xs shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                value={editedContent}
                                onChange={(e) =>
                                    setEditedContent(e.target.value)
                                }
                            />
                            <div className="flex justify-end gap-2">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={cancelEditing}
                                    disabled={saving}
                                >
                                    <XIcon className="size-3.5" /> Annuler
                                </Button>
                                <Button
                                    size="sm"
                                    onClick={saveEditing}
                                    disabled={saving || !editedContent.trim()}
                                >
                                    {saving ? 'Enregistrement…' : 'Enregistrer'}
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <pre
                            className={`rounded-lg bg-muted p-3 font-sans text-xs whitespace-pre-wrap ${expanded ? '' : 'line-clamp-4'}`}
                        >
                            {gen.output_content}
                        </pre>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

// ── Page IA principale ────────────────────────────────────────────────────────

export default function ProjectAi({ project, generations, can }: Props) {
    const [selectedType, setSelectedType] =
        useState<AiGenerationType>('cahier_des_charges');
    const { data, setData, post, processing, errors, reset } = useForm({
        project_id: project.id,
        type: selectedType as string,
        input_prompt: '',
    });

    const selectedTypeMeta = AI_TYPES.find((t) => t.value === selectedType);
    const isTaches = selectedType === 'taches';
    const latestUserStories = generations.find(
        (g) => g.type.value === 'user_stories',
    );
    const canSubmit = isTaches
        ? !!latestUserStories
        : data.input_prompt.trim().length > 0;

    function handleTypeChange(val: AiGenerationType) {
        setSelectedType(val);
        setData('type', val);
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post('/ai-generations', {
            preserveScroll: true,
            onSuccess: () => reset('input_prompt'),
        });
    }

    function handleReuse(gen: AiGeneration) {
        setSelectedType(gen.type.value);
        setData({
            project_id: project.id,
            type: gen.type.value,
            input_prompt: gen.type.value === 'taches' ? '' : gen.input_prompt,
        });
    }

    return (
        <>
            <Head title={`IA — ${project.name}`} />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Génération IA"
                    description={project.name}
                    actions={
                        <Button variant="outline" size="sm" asChild>
                            <Link href={`/projects/${project.id}`}>
                                ← Retour au projet
                            </Link>
                        </Button>
                    }
                />

                <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
                    {/* ── Formulaire ── */}
                    {can.generate ? (
                        <Card className="h-fit lg:sticky lg:top-4">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <BotIcon className="size-5 text-primary" />
                                    Nouvelle génération
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={handleSubmit}
                                    className="space-y-4"
                                >
                                    {/* Type — grille de cartes, toutes visibles */}
                                    <div className="space-y-1.5">
                                        <Label>Type de génération</Label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {AI_TYPES.map((t) => {
                                                const Icon = t.icon;
                                                const active =
                                                    t.value === selectedType;

                                                return (
                                                    <button
                                                        key={t.value}
                                                        type="button"
                                                        onClick={() =>
                                                            handleTypeChange(
                                                                t.value,
                                                            )
                                                        }
                                                        className={`flex flex-col items-start gap-1.5 rounded-lg border p-2.5 text-left text-xs transition-colors ${
                                                            active
                                                                ? 'border-primary bg-primary/5'
                                                                : 'border-input hover:bg-accent'
                                                        }`}
                                                    >
                                                        <Icon
                                                            className={`size-4 ${active ? 'text-primary' : 'text-muted-foreground'}`}
                                                        />
                                                        <span className="font-medium">
                                                            {t.label}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {selectedTypeMeta && (
                                            <p className="text-xs text-muted-foreground">
                                                {selectedTypeMeta.description}
                                            </p>
                                        )}
                                    </div>

                                    {/* Prompt — sauf pour Tâches, qui part des User Stories du projet */}
                                    {isTaches ? (
                                        <div className="space-y-1.5">
                                            <Label>Source</Label>
                                            {latestUserStories ? (
                                                <div className="rounded-md border border-input bg-muted/40 p-3 text-xs text-muted-foreground">
                                                    Basé sur les{' '}
                                                    <span className="font-medium text-foreground">
                                                        User Stories
                                                    </span>{' '}
                                                    générées le{' '}
                                                    {new Date(
                                                        latestUserStories.created_at,
                                                    ).toLocaleDateString(
                                                        'fr-FR',
                                                    )}
                                                    . De vraies tâches seront
                                                    ajoutées au tableau du
                                                    projet, et sa progression
                                                    avancera automatiquement
                                                    au fil de leur avancement.
                                                </div>
                                            ) : (
                                                <div className="space-y-2 rounded-md border border-dashed border-input p-3 text-xs text-muted-foreground">
                                                    <p>
                                                        Générez d&rsquo;abord
                                                        des User Stories pour ce
                                                        projet.
                                                    </p>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleTypeChange(
                                                                'user_stories',
                                                            )
                                                        }
                                                        className="font-medium text-primary hover:underline"
                                                    >
                                                        Générer des User Stories
                                                        →
                                                    </button>
                                                </div>
                                            )}
                                            {errors.input_prompt && (
                                                <p className="text-xs text-destructive">
                                                    {errors.input_prompt}
                                                </p>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="space-y-1.5">
                                            <Label htmlFor="input_prompt">
                                                Description du besoin *
                                            </Label>
                                            <textarea
                                                id="input_prompt"
                                                rows={8}
                                                className="w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                                placeholder="Décrivez votre besoin en détail pour obtenir un meilleur résultat…"
                                                value={data.input_prompt}
                                                onChange={(e) =>
                                                    setData(
                                                        'input_prompt',
                                                        e.target.value,
                                                    )
                                                }
                                                aria-invalid={
                                                    !!errors.input_prompt
                                                }
                                            />
                                            {errors.input_prompt && (
                                                <p className="text-xs text-destructive">
                                                    {errors.input_prompt}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    <Button
                                        type="submit"
                                        className="w-full"
                                        disabled={processing || !canSubmit}
                                    >
                                        <BotIcon className="size-4" />
                                        {processing
                                            ? 'Génération en cours…'
                                            : isTaches
                                              ? 'Créer les tâches'
                                              : 'Générer'}
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    ) : (
                        <Card className="h-fit">
                            <CardContent className="py-8 text-center text-sm text-muted-foreground">
                                Vous n'avez pas les droits pour lancer une
                                génération IA.
                            </CardContent>
                        </Card>
                    )}

                    {/* ── Historique ── */}
                    <div className="space-y-4">
                        <h2 className="font-semibold">
                            Historique{' '}
                            <Badge variant="secondary">
                                {generations.length}
                            </Badge>
                        </h2>

                        {generations.length === 0 ? (
                            <EmptyState
                                icon={BotIcon}
                                title="Aucune génération"
                                description="Lancez votre première génération IA pour ce projet."
                            />
                        ) : (
                            <div className="space-y-4">
                                {generations.map((gen) => (
                                    <GenerationCard
                                        key={gen.id}
                                        gen={gen}
                                        projectId={project.id}
                                        onReuse={handleReuse}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

ProjectAi.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Projets', href: '/projects' },
    ],
};
