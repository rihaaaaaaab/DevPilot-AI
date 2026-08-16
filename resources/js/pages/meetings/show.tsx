import { Head, Link, router } from '@inertiajs/react';
import { CalendarIcon, PencilIcon, Trash2Icon } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Meeting } from '@/types';

type Props = {
    meeting: Meeting;
    can: { update: boolean; delete: boolean };
};

export default function MeetingShow({ meeting, can }: Props) {
    function handleDelete() {
        if (!confirm(`Supprimer la réunion "${meeting.subject}" ?`)) {
            return;
        }

        router.delete(`/projects/${meeting.project_id}/meetings/${meeting.id}`);
    }

    return (
        <>
            <Head title={meeting.subject} />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={meeting.subject}
                    actions={
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" asChild>
                                <Link
                                    href={`/projects/${meeting.project_id}/meetings`}
                                >
                                    ← Retour aux réunions
                                </Link>
                            </Button>
                            {can.update && (
                                <Button variant="outline" size="sm" asChild>
                                    <Link
                                        href={`/projects/${meeting.project_id}/meetings/${meeting.id}/edit`}
                                    >
                                        <PencilIcon className="size-4" />
                                        Modifier
                                    </Link>
                                </Button>
                            )}
                            {can.delete && (
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={handleDelete}
                                >
                                    <Trash2Icon className="size-4" />
                                    Supprimer
                                </Button>
                            )}
                        </div>
                    }
                />

                <Card className="mx-auto w-full max-w-2xl">
                    <CardContent className="space-y-4 pt-6">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <CalendarIcon className="size-4" />
                            {new Date(meeting.meeting_date).toLocaleString(
                                'fr-FR',
                                { dateStyle: 'medium', timeStyle: 'short' },
                            )}
                            {meeting.organizer && (
                                <span>· {meeting.organizer.name}</span>
                            )}
                        </div>

                        {meeting.notes && (
                            <div>
                                <p className="mb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    Notes
                                </p>
                                <p className="text-sm whitespace-pre-wrap">
                                    {meeting.notes}
                                </p>
                            </div>
                        )}

                        {meeting.decisions && (
                            <div>
                                <p className="mb-1 flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    Décisions{' '}
                                    <Badge variant="secondary">Décidé</Badge>
                                </p>
                                <p className="text-sm whitespace-pre-wrap">
                                    {meeting.decisions}
                                </p>
                            </div>
                        )}

                        {!meeting.notes && !meeting.decisions && (
                            <p className="text-sm text-muted-foreground">
                                Aucune note ni décision enregistrée.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

MeetingShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Projets', href: '/projects' },
    ],
};
