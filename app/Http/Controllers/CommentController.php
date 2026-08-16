<?php

namespace App\Http\Controllers;

use App\Http\Requests\Comment\StoreCommentRequest;
use App\Http\Resources\CommentResource;
use App\Models\Comment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function store(StoreCommentRequest $request): RedirectResponse
    {
        $comment = Comment::create([
            ...$request->validated(),
            'user_id' => $request->user()->id,
        ]);

        return back()
            ->with('toast', ['type' => 'success', 'message' => 'Commentaire ajouté.']);
    }

    public function update(Request $request, Comment $comment): RedirectResponse
    {
        $this->authorize('update', $comment);

        $request->validate(
            ['content' => ['required', 'string', 'min:1', 'max:10000']],
            ['content.required' => 'Le contenu du commentaire est obligatoire.',
             'content.max'      => 'Le commentaire ne peut pas dépasser 10 000 caractères.'],
        );

        $comment->update(['content' => $request->content]);

        return back()
            ->with('toast', ['type' => 'success', 'message' => 'Commentaire mis à jour.']);
    }

    public function destroy(Comment $comment): RedirectResponse
    {
        $this->authorize('delete', $comment);

        $comment->delete();

        return back()
            ->with('toast', ['type' => 'success', 'message' => 'Commentaire supprimé.']);
    }
}
