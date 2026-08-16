<?php

namespace App\Http\Controllers;

use App\Http\Resources\ActivityLogResource;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Activitylog\Models\Activity;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class ActivityController extends Controller
{
    public function index(Request $request): Response
    {
        if (! $request->user()->can('activities.view')) {
            throw new AccessDeniedHttpException;
        }

        $activities = Activity::with('causer')
            ->latest()
            ->paginate(30)
            ->withQueryString();

        return Inertia::render('activities/index', [
            'activities' => ActivityLogResource::collection($activities),
        ]);
    }
}
