import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangleIcon,
    BotIcon,
    BriefcaseIcon,
    CheckCircleIcon,
    ClockIcon,
    FileTextIcon,
    MessageSquareIcon,
    UsersIcon,
} from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { dashboard } from '@/routes';
import type { DashboardStats, RecentActivity } from '@/types';

type Props = {
    stats: DashboardStats;
    recent_activity: RecentActivity[];
};

const activityIcons: Record<RecentActivity['type'], React.ElementType> = {
    client: UsersIcon,
    project: BriefcaseIcon,
    task: CheckCircleIcon,
    comment: MessageSquareIcon,
    document: FileTextIcon,
    meeting: ClockIcon,
    ai_generation: BotIcon,
};

const activityColors: Record<RecentActivity['type'], string> = {
    client: 'bg-pink-100 text-pink-600 dark:bg-pink-900/40 dark:text-pink-400',
    project: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400',
    task: 'bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400',
    comment:
        'bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400',
    document:
        'bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-400',
    meeting: 'bg-cyan-100 text-cyan-600 dark:bg-cyan-900/40 dark:text-cyan-400',
    ai_generation:
        'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400',
};

export default function Dashboard({ stats, recent_activity }: Props) {
    // Garde défensive — ne devrait jamais arriver avec le controller en place
    if (!stats) {
        return null;
    }

    const statCards = [
        {
            label: 'Clients',
            value: stats.clients_count,
            icon: UsersIcon,
            href: '/clients',
            color: 'text-blue-600',
            bg: 'bg-blue-50 dark:bg-blue-900/20',
        },
        {
            label: 'Projets actifs',
            value: stats.active_projects_count,
            sub: `${stats.projects_count} au total`,
            icon: BriefcaseIcon,
            href: '/projects',
            color: 'text-violet-600',
            bg: 'bg-violet-50 dark:bg-violet-900/20',
        },
        {
            label: 'Mes tâches',
            value: stats.my_tasks_count,
            sub: `${stats.tasks_count} au total`,
            icon: CheckCircleIcon,
            href: '/tasks',
            color: 'text-green-600',
            bg: 'bg-green-50 dark:bg-green-900/20',
        },
        {
            label: 'Tâches en retard',
            value: stats.overdue_tasks_count,
            icon: AlertTriangleIcon,
            href: '/tasks',
            color:
                stats.overdue_tasks_count > 0
                    ? 'text-red-600'
                    : 'text-muted-foreground',
            bg:
                stats.overdue_tasks_count > 0
                    ? 'bg-red-50 dark:bg-red-900/20'
                    : 'bg-muted',
        },
    ];

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                {/* ── Stats ── */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {statCards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <Link
                                key={card.label}
                                href={card.href}
                                className="group"
                            >
                                <Card className="transition-shadow group-hover:shadow-md">
                                    <CardHeader className="pb-2">
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                                {card.label}
                                            </CardTitle>
                                            <div
                                                className={`rounded-lg p-2 ${card.bg}`}
                                            >
                                                <Icon
                                                    className={`size-4 ${card.color}`}
                                                />
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <p
                                            className={`text-3xl font-bold ${card.color}`}
                                        >
                                            {card.value}
                                        </p>
                                        {card.sub && (
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {card.sub}
                                            </p>
                                        )}
                                    </CardContent>
                                </Card>
                            </Link>
                        );
                    })}
                </div>

                {/* ── Activité récente ── */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">
                            Activité récente
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {recent_activity.length === 0 ? (
                            <EmptyState
                                icon={ClockIcon}
                                title="Aucune activité récente"
                                description="Les actions de votre équipe apparaîtront ici."
                            />
                        ) : (
                            <ul className="divide-y divide-border">
                                {recent_activity.map((item) => {
                                    const Icon = activityIcons[item.type];
                                    const color = activityColors[item.type];

                                    return (
                                        <li
                                            key={`${item.type}-${item.id}`}
                                            className="flex items-center gap-3 py-3"
                                        >
                                            <div
                                                className={`flex size-8 shrink-0 items-center justify-center rounded-full ${color}`}
                                            >
                                                <Icon className="size-4" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <Link
                                                    href={item.href}
                                                    className="truncate text-sm font-medium hover:underline"
                                                >
                                                    {item.label}
                                                </Link>
                                                {item.sub_label && (
                                                    <p className="truncate text-xs text-muted-foreground">
                                                        {item.sub_label}
                                                    </p>
                                                )}
                                            </div>
                                            <time className="shrink-0 text-xs text-muted-foreground">
                                                {item.date}
                                            </time>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};
