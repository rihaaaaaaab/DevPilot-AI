import { Head, Link } from '@inertiajs/react';
import { CalendarIcon, PlusIcon } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Meeting, Paginated } from '@/types';

type Props = {
    project: { id: number; name: string };
    meetings: Paginated<Meeting>;
    can: { create: boolean };
};

export default function MeetingsIndex({ project, meetings, can }: Props) {
    return (
        <>
            <Head title={`Réunions — ${project.name}`} />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Réunions"
                    description={project.name}
                    actions={
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" asChild>
                                <Link href={`/projects/${project.id}`}>← Retour au projet</Link>
                            </Button>
                            {can.create && (
                                <Button size="sm" asChild>
                                    <Link href={`/projects/${project.id}/meetings/create`}>
                                        <PlusIcon className="size-4" />
                                        Nouvelle réunion
                                    </Link>
                                </Button>
                            )}
                        </div>
                    }
                />

                {meetings.data.length === 0 ? (
                    <EmptyState
                        icon={CalendarIcon}
                        title="Aucune réunion"
                        description="Planifiez la première réunion de ce projet."
                        action={can.create && (
                            <Button asChild>
                                <Link href={`/projects/${project.id}/meetings/create`}>
                                    <PlusIcon className="size-4" /> Nouvelle réunion
                                </Link>
                            </Button>
                        )}
                    />
                ) : (
                    <div className="divide-y divide-border rounded-xl border">
                        {meetings.data.map((meeting) => (
                            <Link
                                key={meeting.id}
                                href={`/projects/${project.id}/meetings/${meeting.id}`}
                                className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30"
                            >
                                <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium">{meeting.subject}</p>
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

                {meetings.last_page > 1 && (
                    <div className="flex items-center justify-between border-t px-4 py-3">
                        <p className="text-sm text-muted-foreground">
                            {meetings.from}–{meetings.to} sur {meetings.total}
                        </p>
                        <div className="flex gap-1">
                            {meetings.links.map((link) => (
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
        </>
    );
}

MeetingsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Projets', href: '/projects' },
    ],
};
