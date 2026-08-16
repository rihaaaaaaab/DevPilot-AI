import { Head, Link, useForm } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Props = {
    project: { id: number; name: string };
};

export default function MeetingCreate({ project }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        project_id: project.id,
        subject: '',
        meeting_date: '',
        notes: '',
        decisions: '',
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post(`/projects/${project.id}/meetings`);
    }

    return (
        <>
            <Head title="Nouvelle réunion" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Nouvelle réunion"
                    description={project.name}
                    actions={
                        <Button variant="outline" size="sm" asChild>
                            <Link href={`/projects/${project.id}/meetings`}>Annuler</Link>
                        </Button>
                    }
                />

                <form onSubmit={handleSubmit} className="mx-auto w-full max-w-2xl space-y-6">
                    <div className="space-y-1.5">
                        <Label htmlFor="subject">Sujet *</Label>
                        <Input
                            id="subject"
                            value={data.subject}
                            onChange={(e) => setData('subject', e.target.value)}
                            aria-invalid={!!errors.subject}
                        />
                        {errors.subject && <p className="text-xs text-destructive">{errors.subject}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="meeting_date">Date et heure *</Label>
                        <Input
                            id="meeting_date"
                            type="datetime-local"
                            value={data.meeting_date}
                            onChange={(e) => setData('meeting_date', e.target.value)}
                            aria-invalid={!!errors.meeting_date}
                        />
                        {errors.meeting_date && <p className="text-xs text-destructive">{errors.meeting_date}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="notes">Notes</Label>
                        <textarea
                            id="notes"
                            rows={5}
                            className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] resize-y"
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="decisions">Décisions</Label>
                        <textarea
                            id="decisions"
                            rows={4}
                            className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] resize-y"
                            value={data.decisions}
                            onChange={(e) => setData('decisions', e.target.value)}
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <Button type="button" variant="outline" asChild>
                            <Link href={`/projects/${project.id}/meetings`}>Annuler</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Création…' : 'Créer la réunion'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

MeetingCreate.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Projets', href: '/projects' },
    ],
};
