<?php

namespace App\Http\Controllers;

use App\Http\Requests\Client\StoreClientRequest;
use App\Http\Requests\Client\UpdateClientRequest;
use App\Http\Resources\ClientResource;
use App\Models\Client;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ClientController extends Controller
{
    public function index(): Response
    {
        $this->authorize('viewAny', Client::class);

        $clients = Client::withCount('projects')
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('clients/index', [
            'clients' => ClientResource::collection($clients),
            'can' => [
                'create' => request()->user()->can('create', Client::class),
            ],
        ]);
    }

    public function show(Client $client): Response
    {
        $this->authorize('view', $client);

        $client->load(['projects' => fn ($q) => $q->withCount('tasks')->latest()]);

        return Inertia::render('clients/show', [
            'client' => new ClientResource($client),
            'can' => [
                'update' => request()->user()->can('update', $client),
                'delete' => request()->user()->can('delete', $client),
            ],
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Client::class);

        return Inertia::render('clients/create');
    }

    public function store(StoreClientRequest $request): RedirectResponse
    {
        $client = Client::create($request->validated());

        return to_route('clients.index')
            ->with('toast', ['type' => 'success', 'message' => 'Client créé avec succès.']);
    }

    public function edit(Client $client): Response
    {
        $this->authorize('update', $client);

        return Inertia::render('clients/edit', [
            'client' => new ClientResource($client),
        ]);
    }

    public function update(UpdateClientRequest $request, Client $client): RedirectResponse
    {
        $client->update($request->validated());

        return to_route('clients.show', $client)
            ->with('toast', ['type' => 'success', 'message' => 'Client mis à jour avec succès.']);
    }

    public function destroy(Client $client): RedirectResponse
    {
        $this->authorize('delete', $client);

        $client->delete();

        return to_route('clients.index')
            ->with('toast', ['type' => 'success', 'message' => 'Client supprimé.']);
    }
}
