import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRightIcon,
    BotIcon,
    BriefcaseIcon,
    CalendarIcon,
    CheckCircle2Icon,
    ClockIcon,
    FileTextIcon,
    ListChecksIcon,
    UsersIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { dashboard, login } from '@/routes';

// ── Révélation au scroll (IntersectionObserver, sans dépendance externe) ──────

function Reveal({
    children,
    delay = 0,
    className = '',
}: {
    children: ReactNode;
    delay?: number;
    className?: string;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const node = ref.current;

        if (!node) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.15 },
        );

        observer.observe(node);

        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            style={{ transitionDelay: visible ? `${delay}ms` : '0ms' }}
            className={`transition-all duration-700 ease-out ${
                visible
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-6 opacity-0'
            } ${className}`}
        >
            {children}
        </div>
    );
}

// ── Données ────────────────────────────────────────────────────────────────────

const FEATURES = [
    {
        icon: UsersIcon,
        title: 'Clients',
        description:
            'Centralisez les informations de contact et suivez chaque relation client dans un seul endroit.',
    },
    {
        icon: BriefcaseIcon,
        title: 'Projets',
        description:
            'Statut, priorité, budget, échéances et avancement — une vue claire sur chaque mandat en cours.',
    },
    {
        icon: ListChecksIcon,
        title: 'Tâches',
        description:
            'Un tableau kanban pour répartir le travail entre développeurs, designers et chefs de projet.',
    },
    {
        icon: FileTextIcon,
        title: 'Documents',
        description:
            'Cahiers des charges, contrats et maquettes rattachés directement au bon projet.',
    },
    {
        icon: CalendarIcon,
        title: 'Réunions',
        description:
            'Notes, décisions et comptes rendus consultables par toute l’équipe, à tout moment.',
    },
    {
        icon: BotIcon,
        title: 'Génération IA',
        description:
            'D’une simple description à un cahier des charges, des user stories et une estimation chiffrée.',
    },
];

const STEPS = [
    {
        number: '01',
        title: 'Décrivez le besoin',
        description:
            'Une phrase suffit : le contexte du client et l’idée du projet à lancer.',
    },
    {
        number: '02',
        title: 'L’IA prépare le terrain',
        description:
            'Cahier des charges, fonctionnalités, user stories et estimation générés en quelques secondes.',
    },
    {
        number: '03',
        title: 'L’équipe passe à l’action',
        description:
            'Les tâches sont réparties, le projet suivi, et rien ne se perd entre les outils.',
    },
];

const GENERATION_LINES = [
    {
        text: '# Cahier des charges — Marketplace B2B',
        className: 'font-semibold text-foreground',
    },
    { text: '', className: '' },
    { text: '## Contexte', className: 'font-medium text-foreground/80' },
    { text: 'Créer une place de marché mettant en relation', className: '' },
    { text: 'artisans et professionnels du bâtiment.', className: '' },
    { text: '', className: '' },
    {
        text: '## Fonctionnalités clés',
        className: 'font-medium text-foreground/80',
    },
    { text: '— Authentification et profils vérifiés', className: '' },
    { text: '— Mise en relation et messagerie intégrée', className: '' },
    { text: '— Paiement sécurisé et facturation', className: '' },
];

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="DevPilot AI — Gestion de projets pour agences web" />

            <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
                {/* ── Fond animé ── */}
                <div
                    aria-hidden
                    className="pointer-events-none fixed inset-0 overflow-hidden"
                >
                    <div className="bg-grid absolute inset-0" />
                    <div className="motion-safe:animate-float-a absolute top-[-10%] left-[-5%] size-[32rem] rounded-full bg-foreground/[0.06] blur-3xl dark:bg-foreground/[0.08]" />
                    <div className="motion-safe:animate-float-b absolute right-[-8%] bottom-[-15%] size-[28rem] rounded-full bg-foreground/[0.05] blur-3xl dark:bg-foreground/[0.07]" />
                </div>

                {/* ── Header ── */}
                <header className="relative z-10 border-b border-border/60 backdrop-blur-sm">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                        <div className="flex items-center gap-2.5">
                            <span className="flex size-8 items-center justify-center rounded-lg bg-foreground text-sm font-bold text-background">
                                D
                            </span>
                            <span className="text-base font-semibold tracking-tight">
                                DevPilot{' '}
                                <span className="text-muted-foreground">
                                    AI
                                </span>
                            </span>
                        </div>

                        {auth.user ? (
                            <Button asChild size="sm">
                                <Link href={dashboard()}>
                                    Tableau de bord
                                    <ArrowRightIcon className="size-4" />
                                </Link>
                            </Button>
                        ) : (
                            <Button asChild variant="outline" size="sm">
                                <Link href={login()}>Se connecter</Link>
                            </Button>
                        )}
                    </div>
                </header>

                {/* ── Hero ── */}
                <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-16 px-6 pt-16 pb-24 lg:grid-cols-2 lg:pt-24 lg:pb-32">
                    <div className="opacity-100 transition-all duration-700 starting:translate-y-4 starting:opacity-0">
                        <Badge variant="secondary" className="mb-6">
                            Plateforme pour agences web
                        </Badge>

                        <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                            Pilotez vos projets.
                            <br />
                            <span className="bg-gradient-to-r from-foreground to-foreground/30 bg-clip-text text-transparent">
                                Laissez l’IA préparer le terrain.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-lg text-lg text-muted-foreground">
                            Clients, projets, tâches, documents et réunions dans
                            un seul outil — et une IA qui rédige le premier jet
                            de vos cahiers des charges, user stories et
                            estimations.
                        </p>

                        <div className="mt-9 flex flex-wrap items-center gap-4">
                            <Button asChild size="lg">
                                <Link href={auth.user ? dashboard() : login()}>
                                    {auth.user
                                        ? 'Accéder au tableau de bord'
                                        : 'Se connecter'}
                                    <ArrowRightIcon className="size-4" />
                                </Link>
                            </Button>
                            <Button asChild variant="ghost" size="lg">
                                <a href="#fonctionnalites">
                                    Voir les fonctionnalités
                                </a>
                            </Button>
                        </div>

                        <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                            {[
                                'Clients',
                                'Projets',
                                'Tâches',
                                'Documents',
                                'Réunions',
                                'IA',
                            ].map((label, i) => (
                                <span
                                    key={label}
                                    className="flex items-center gap-2"
                                >
                                    {i > 0 && (
                                        <span className="hidden size-1 rounded-full bg-border sm:block" />
                                    )}
                                    {label}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* ── Carte de démonstration : génération IA ── */}
                    <div className="relative opacity-100 transition-all delay-150 duration-700 starting:translate-y-6 starting:opacity-0">
                        <div className="motion-safe:animate-float-b absolute -top-6 -right-4 z-20 hidden rounded-full border border-border bg-card px-4 py-2 text-xs font-medium shadow-md sm:flex sm:items-center sm:gap-2">
                            <CheckCircle2Icon className="size-3.5 text-foreground" />
                            Estimation générée
                        </div>
                        <div className="motion-safe:animate-float-a absolute -bottom-5 -left-4 z-20 hidden rounded-full border border-border bg-card px-4 py-2 text-xs font-medium shadow-md sm:flex sm:items-center sm:gap-2">
                            6 types de génération
                        </div>

                        <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
                            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
                                <div className="flex items-center gap-2">
                                    <Badge
                                        variant="secondary"
                                        className="gap-1.5"
                                    >
                                        <BotIcon className="size-3.5" />
                                        Cahier des charges
                                    </Badge>
                                </div>
                                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                    <ClockIcon className="size-3" />à l’instant
                                </span>
                            </div>

                            <div className="space-y-1.5 px-5 py-6 font-mono text-[13px] leading-relaxed">
                                {GENERATION_LINES.map((line, i) => (
                                    <p
                                        key={i}
                                        className={`text-foreground/70 opacity-100 transition-all starting:-translate-x-2 starting:opacity-0 ${line.className}`}
                                        style={{
                                            transitionDuration: '500ms',
                                            transitionDelay: `${300 + i * 120}ms`,
                                        }}
                                    >
                                        {line.text || ' '}
                                    </p>
                                ))}
                                <p
                                    className="text-foreground/70 opacity-100 transition-all starting:-translate-x-2 starting:opacity-0"
                                    style={{
                                        transitionDuration: '500ms',
                                        transitionDelay: `${300 + GENERATION_LINES.length * 120}ms`,
                                    }}
                                >
                                    <span className="motion-safe:animate-blink inline-block h-3.5 w-1.5 translate-y-0.5 bg-foreground/60" />
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Fonctionnalités ── */}
                <section
                    id="fonctionnalites"
                    className="relative z-10 mx-auto max-w-6xl px-6 py-24"
                >
                    <Reveal className="mx-auto max-w-2xl text-center">
                        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                            Tout ce dont une agence a besoin
                        </h2>
                        <p className="mt-4 text-muted-foreground">
                            Une seule plateforme pour remplacer les tableurs,
                            les outils épars et les échanges perdus.
                        </p>
                    </Reveal>

                    <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {FEATURES.map((feature, i) => (
                            <Reveal key={feature.title} delay={i * 80}>
                                <div className="group h-full rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-foreground/20 hover:shadow-lg">
                                    <div className="flex size-11 items-center justify-center rounded-xl bg-foreground/[0.06] transition-colors group-hover:bg-foreground/10 dark:bg-foreground/10">
                                        <feature.icon className="size-5" />
                                    </div>
                                    <h3 className="mt-5 font-semibold">
                                        {feature.title}
                                    </h3>
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        {feature.description}
                                    </p>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </section>

                {/* ── Comment ça marche ── */}
                <section className="relative z-10 mx-auto max-w-6xl px-6 py-24">
                    <Reveal className="mx-auto max-w-2xl text-center">
                        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                            De l’idée à l’exécution
                        </h2>
                        <p className="mt-4 text-muted-foreground">
                            Trois étapes entre un besoin flou et un projet
                            lancé.
                        </p>
                    </Reveal>

                    <div className="relative mt-16 grid gap-10 sm:grid-cols-3">
                        <div
                            aria-hidden
                            className="absolute top-6 right-0 left-0 hidden h-px bg-gradient-to-r from-transparent via-border to-transparent sm:block"
                        />
                        {STEPS.map((step, i) => (
                            <Reveal
                                key={step.number}
                                delay={i * 120}
                                className="relative text-center sm:text-left"
                            >
                                <span className="relative z-10 mx-auto flex size-12 items-center justify-center rounded-full border border-border bg-background font-mono text-sm font-semibold sm:mx-0">
                                    {step.number}
                                </span>
                                <h3 className="mt-5 font-semibold">
                                    {step.title}
                                </h3>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    {step.description}
                                </p>
                            </Reveal>
                        ))}
                    </div>
                </section>

                {/* ── CTA final ── */}
                <section className="relative z-10 mx-auto max-w-6xl px-6 pb-24">
                    <Reveal>
                        <div className="relative overflow-hidden rounded-3xl border border-border bg-foreground px-8 py-16 text-center text-background sm:px-16">
                            <div
                                className="bg-grid absolute inset-0 opacity-20 invert"
                                aria-hidden
                            />
                            <div className="relative">
                                <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                    Prêt à reprendre le contrôle de vos projets
                                    ?
                                </h2>
                                <p className="mx-auto mt-4 max-w-md text-background/70">
                                    Connectez-vous pour retrouver vos clients,
                                    vos projets et l’historique de vos
                                    générations IA.
                                </p>
                                <Button
                                    asChild
                                    size="lg"
                                    variant="secondary"
                                    className="mt-8"
                                >
                                    <Link
                                        href={auth.user ? dashboard() : login()}
                                    >
                                        {auth.user
                                            ? 'Accéder au tableau de bord'
                                            : 'Se connecter'}
                                        <ArrowRightIcon className="size-4" />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </Reveal>
                </section>

                {/* ── Footer ── */}
                <footer className="relative z-10 border-t border-border/60">
                    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground sm:flex-row">
                        <div className="flex items-center gap-2">
                            <span className="flex size-5 items-center justify-center rounded-md bg-foreground text-[11px] font-bold text-background">
                                D
                            </span>
                            <span>
                                DevPilot AI — gestion de projets pour agences
                                web.
                            </span>
                        </div>
                        <span>© {new Date().getFullYear()}</span>
                    </div>
                </footer>
            </div>
        </>
    );
}
