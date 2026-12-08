<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Media;
use App\Models\Post;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/index', [
            'stats' => [
                'people' => User::query()->where('is_active', true)->count(),
                'events' => Event::query()->count(),
                'posts' => Post::query()->count(),
                'media' => Media::query()->count(),
            ],
            'events' => Event::query()->orderByDesc('starts_on')->get()->map->toSummary(),
        ]);
    }
}
