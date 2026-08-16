<?php

namespace App\Http\Controllers;

use App\Http\Requests\Document\StoreDocumentRequest;
use App\Http\Resources\DocumentResource;
use App\Models\Document;
use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class DocumentController extends Controller
{
    public function index(Project $project): Response
    {
        $this->authorize('viewAny', Document::class);

        // dev/designer/client : vérifier qu'ils sont membres du projet
        if (request()->user()->hasRole(['developpeur', 'designer', 'client'])) {
            $this->authorize('view', $project);
        }

        $documents = $project->documents()
            ->with('uploader')
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('documents/index', [
            'project'   => $project->only('id', 'name'),
            'documents' => DocumentResource::collection($documents),
            'can'       => ['upload' => request()->user()->can('create', Document::class)],
        ]);
    }

    public function show(Project $project, Document $document): Response
    {
        $this->authorize('view', $document);

        $document->load(['project', 'uploader']);

        return Inertia::render('documents/show', [
            'document' => new DocumentResource($document),
            'can'      => ['delete' => request()->user()->can('delete', $document)],
        ]);
    }

    public function store(StoreDocumentRequest $request): RedirectResponse
    {
        $file = $request->file('file');

        // Stockage dans storage/app/private/documents/{project_id}/
        $path = $file->store(
            "documents/{$request->project_id}",
            'local',
        );

        Document::create([
            'project_id'  => $request->project_id,
            'uploaded_by' => $request->user()->id,
            'name'        => $request->name,
            'type'        => $request->type,
            'file_path'   => $path,
            'file_size'   => $request->fileSizeInBytes(),
        ]);

        return back()
            ->with('toast', ['type' => 'success', 'message' => 'Document uploadé avec succès.']);
    }

    public function destroy(Project $project, Document $document): RedirectResponse
    {
        $this->authorize('delete', $document);

        // Supprimer le fichier physique
        if (Storage::disk('local')->exists($document->file_path)) {
            Storage::disk('local')->delete($document->file_path);
        }

        $document->delete();

        return to_route('projects.documents.index', $project)
            ->with('toast', ['type' => 'success', 'message' => 'Document supprimé.']);
    }
}
