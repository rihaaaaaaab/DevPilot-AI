import { Head, Link, useForm } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Client } from '@/types';

type Props = {
    client: Client;
};

export default function ClientEdit({ client }: Props) {
    const { data, setData, patch, processing, errors } = useForm({
        company_name: client.company_name,
        contact_name: client.contact_name,
        email: client.email,
        phone: client.phone ?? '',
        address: client.address ?? '',
        description: client.description ?? '',
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        patch(`/clients/${client.id}`);
    }

    return (
        <>
            <Head title={`Modifier — ${client.company_name}`} />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={`Modifier — ${client.company_name}`}
                    actions={
                        <Button variant="outline" size="sm" asChild>
                            <Link href={`/clients/${client.id}`}>Annuler</Link>
                        </Button>
                    }
                />

                <form onSubmit={handleSubmit} className="mx-auto w-full max-w-2xl space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="company_name">Entreprise *</Label>
                            <Input
                                id="company_name"
                                value={data.company_name}
                                onChange={(e) => setData('company_name', e.target.value)}
                                aria-invalid={!!errors.company_name}
                            />
                            {errors.company_name && <p className="text-xs text-destructive">{errors.company_name}</p>}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="contact_name">Contact *</Label>
                            <Input
                                id="contact_name"
                                value={data.contact_name}
                                onChange={(e) => setData('contact_name', e.target.value)}
                                aria-invalid={!!errors.contact_name}
                            />
                            {errors.contact_name && <p className="text-xs text-destructive">{errors.contact_name}</p>}
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="email">Email *</Label>
                        <Input
                            id="email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            aria-invalid={!!errors.email}
                        />
                        {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="phone">Téléphone</Label>
                            <Input id="phone" value={data.phone} onChange={(e) => setData('phone', e.target.value)} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="address">Adresse</Label>
                            <Input id="address" value={data.address} onChange={(e) => setData('address', e.target.value)} />
                        </div>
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

                    <div className="flex justify-end gap-3 pt-2">
                        <Button type="button" variant="outline" asChild>
                            <Link href={`/clients/${client.id}`}>Annuler</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Enregistrement…' : 'Enregistrer'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

ClientEdit.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Clients', href: '/clients' },
    ],
};
