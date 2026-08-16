import { Head, Link } from '@inertiajs/react';
import {
    BotIcon,
    BriefcaseIcon,
    CalendarIcon,
    FileTextIcon,
    HistoryIcon,
    MessageSquareIcon,
    UsersIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { ActivityLogEntry, Paginated } from '@/types';

type Props = {
    activities: Paginated<ActivityLogEntry>;
};

const SUBJECT_ICONS: Record<string, LucideIcon> = {
    Client: UsersIcon,
    Project: BriefcaseIcon,
    Task: FileTextIcon,
    Comment: MessageSquareIcon,
    Document: FileTextIcon,
    Meeting: CalendarIcon,
    'Ai Generation': BotIcon,
};

const EVENT_LABELS: Record<string, string> = {
    created: 'a créé',
    updated: 'a modifié',
    deleted: 'a supprimé',
};

export default function ActivitiesIndex({ activities }: Props) {
    return (
        <>
            <Head title="Historique des activités" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Historique des activités"
                    description={`${activities.total} action${activities.total > 1 ? 's' : ''} enregistrée${activities.total > 1 ? 's' : ''}`}
                />

                {activities.data.length === 0 ? (
                    <EmptyState
                        icon={HistoryIcon}
                        title="Aucune activité"
                        description="Les actions effectuées sur la plateforme (création, modification, suppression) apparaîtront ici."
                    />
                ) : (
                    <div className="overflow-hidden rounded-xl border">
                        <table className="w-full text-sm">
                            <thead className="border-b bg-muted/40">
                                <tr>
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                        Action
                                    </th>
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                        Auteur
                                    </th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">
                                        Type
                                    </th>
                                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                                        Date
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {activities.data.map((activity) => {
                                    const Icon =
                                        (activity.subject_type &&
                                            SUBJECT_ICONS[
                                                activity.subject_type
                                            ]) ||
                                        HistoryIcon;
                                    const eventLabel = activity.event
                                        ? (EVENT_LABELS[activity.event] ??
                                          activity.event)
                                        : activity.description;

                                    return (
                                        <tr
                                            key={activity.id}
                                            className="hover:bg-muted/30"
                                        >
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                                        <Icon className="size-4" />
                                                    </div>
                                                    <span>
                                                        {eventLabel}
                                                        {activity.subject_type && (
                                                            <span className="text-muted-foreground">
                                                                {' '}
                                                                —{' '}
                                                                {
                                                                    activity.subject_type
                                                                }
                                                            </span>
                                                        )}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {activity.causer?.name ??
                                                    'Système'}
                                            </td>
                                            <td className="hidden px-4 py-3 md:table-cell">
                                                {activity.subject_type && (
                                                    <Badge variant="secondary">
                                                        {activity.subject_type}
                                                    </Badge>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right text-muted-foreground">
                                                {new Date(
                                                    activity.created_at,
                                                ).toLocaleString('fr-FR', {
                                                    dateStyle: 'medium',
                                                    timeStyle: 'short',
                                                })}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        {/* Pagination */}
                        {activities.last_page > 1 && (
                            <div className="flex items-center justify-between border-t px-4 py-3">
                                <p className="text-sm text-muted-foreground">
                                    {activities.from}–{activities.to} sur{' '}
                                    {activities.total}
                                </p>
                                <div className="flex gap-1">
                                    {activities.links.map((link) => (
                                        <Button
                                            key={link.label}
                                            size="sm"
                                            variant={
                                                link.active
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            disabled={!link.url}
                                            asChild={!!link.url}
                                        >
                                            {link.url ? (
                                                <Link
                                                    href={link.url}
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
                                            ) : (
                                                <span
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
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

ActivitiesIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Historique', href: '/activities' },
    ],
};
