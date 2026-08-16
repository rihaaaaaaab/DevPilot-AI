import { Head, Link, router, useForm } from '@inertiajs/react';
import { BuildingIcon, MailIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Client, Paginated } from '@/types';

type Props = {
    clients: Paginated<Client>;
    can: { create: boolean };
};

type ClientFormData = {
    company_name: string;
    contact_name: string;
    email: string;
    phone: string;
    address: string;
    description: string;
};

function ClientForm({
    open,
    onClose,
    client,
}: {
    open: boolean;
    onClose: () => void;
    client?: Client;
}) {
    const isEdit = !!client;
    const { data, setData, post, patch, processing, errors, reset } = useForm<ClientFormData>({
        company_name: client?.company_name ?? '',
        contact_name: client?.contact_name ?? '',
        email:        client?.email ?? '',
        phone:        client?.phone ?? '',
        address:      client?.address ?? '',
        description:  client?.description ?? '',
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (isEdit) {
            patch(`/clients/${client.id}`, { onSuccess: () => { reset(); onClose(); } });
        } else {
            post('/clients', { onSuccess: () => { reset(); onClose(); } });
        }
    }

    return (
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{isEdit ? 'Modifier le client' : 'Nouveau client'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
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
                            <Input
                                id="phone"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="address">Adresse</Label>
                            <Input
                                id="address"
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="description">Description</Label>
                        <textarea
                            id="description"
                            rows={3}
                            className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                        />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
                        <Button type="submit" disabled={processing}>
                            {isEdit ? 'Enregistrer' : 'Créer'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function ClientsIndex({ clients, can }: Props) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState<Client | undefined>();
    const [search, setSearch] = useState('');

    function handleSearch(e: React.FormEvent) {
        e.preventDefault();
        router.get('/clients', { search }, { preserveState: true, replace: true });
    }

    function handleDelete(client: Client) {
        if (!confirm(`Supprimer le client "${client.company_name}" ?`)) return;
        router.delete(`/clients/${client.id}`);
    }

    function openEdit(client: Client) {
        setEditingClient(client);
        setModalOpen(true);
    }

    function closeModal() {
        setModalOpen(false);
        setEditingClient(undefined);
    }

    return (
        <>
            <Head title="Clients" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Clients"
                    description={`${clients.total} client${clients.total > 1 ? 's' : ''}`}
                    actions={
                        can.create && (
                            <Button onClick={() => setModalOpen(true)}>
                                <PlusIcon className="size-4" />
                                Nouveau client
                            </Button>
                        )
                    }
                />

                {/* ── Recherche ── */}
                <form onSubmit={handleSearch} className="flex gap-2">
                    <div className="relative flex-1 max-w-sm">
                        <SearchIcon className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            className="pl-9"
                            placeholder="Rechercher un client…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <Button type="submit" variant="outline">Rechercher</Button>
                </form>

                {/* ── Liste ── */}
                {clients.data.length === 0 ? (
                    <EmptyState
                        icon={BuildingIcon}
                        title="Aucun client"
                        description="Commencez par créer votre premier client."
                        action={can.create && (
                            <Button onClick={() => setModalOpen(true)}>
                                <PlusIcon className="size-4" /> Nouveau client
                            </Button>
                        )}
                    />
                ) : (
                    <div className="overflow-hidden rounded-xl border">
                        <table className="w-full text-sm">
                            <thead className="border-b bg-muted/40">
                                <tr>
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Entreprise</th>
                                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Contact</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">Email</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">Projets</th>
                                    <th className="px-4 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {clients.data.map((client) => (
                                    <tr key={client.id} className="hover:bg-muted/30">
                                        <td className="px-4 py-3">
                                            <Link
                                                href={`/clients/${client.id}`}
                                                className="font-medium hover:underline"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                                        {client.company_name.charAt(0).toUpperCase()}
                                                    </div>
                                                    {client.company_name}
                                                </div>
                                            </Link>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">{client.contact_name}</td>
                                        <td className="hidden px-4 py-3 md:table-cell">
                                            <a href={`mailto:${client.email}`} className="flex items-center gap-1 text-muted-foreground hover:text-foreground">
                                                <MailIcon className="size-3.5" />
                                                {client.email}
                                            </a>
                                        </td>
                                        <td className="hidden px-4 py-3 lg:table-cell">
                                            <Badge variant="secondary">{client.projects_count ?? 0}</Badge>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1">
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    onClick={() => openEdit(client)}
                                                    aria-label="Modifier"
                                                >
                                                    <PencilIcon className="size-4" />
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="text-destructive hover:text-destructive"
                                                    onClick={() => handleDelete(client)}
                                                    aria-label="Supprimer"
                                                >
                                                    <Trash2Icon className="size-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* Pagination */}
                        {clients.last_page > 1 && (
                            <div className="flex items-center justify-between border-t px-4 py-3">
                                <p className="text-sm text-muted-foreground">
                                    {clients.from}–{clients.to} sur {clients.total}
                                </p>
                                <div className="flex gap-1">
                                    {clients.links.map((link) => (
                                        <Button
                                            key={link.label}
                                            size="sm"
                                            variant={link.active ? 'default' : 'outline'}
                                            disabled={!link.url}
                                            asChild={!!link.url}
                                        >
                                            {link.url ? (
                                                <Link
                                                    href={link.url}
                                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                                />
                                            ) : (
                                                <span dangerouslySetInnerHTML={{ __html: link.label }} />
                                            )}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* ── Modal création / édition ── */}
            <ClientForm
                open={modalOpen}
                onClose={closeModal}
                client={editingClient}
            />
        </>
    );
}

ClientsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Clients', href: '/clients' },
    ],
};
