<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\PersonMerger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PersonController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/people', [
            'people' => User::query()->withCount(['posts', 'areas'])->orderByDesc('is_active')->orderBy('name')->get()
                ->map(fn (User $u) => $u->toPerson() + [
                    'is_active' => $u->is_active,
                    'posts_count' => $u->posts_count,
                    'areas_count' => $u->areas_count,
                    'last_seen_at' => $u->last_seen_at?->toIso8601String(),
                    'created_at' => $u->created_at->toIso8601String(),
                ]),
            'colors' => User::COLORS,
        ]);
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:40', 'regex:/^[\pL\pN ._\-]+$/u'],
            'color' => ['required', Rule::in(User::COLORS)],
            'is_active' => ['required', 'boolean'],
        ]);
        $data['name'] = preg_replace('/\s+/', ' ', trim($data['name']));
        $existing = User::findByNameInsensitive($data['name']);
        if ($existing && $existing->id !== $user->id) {
            throw ValidationException::withMessages(['name' => 'Diesen Namen gibt es schon. Zum Zusammenführen "Zusammenführen" nutzen.']);
        }

        $user->update($data);
        if (! $user->is_active) {
            DB::table('sessions')->where('user_id', $user->id)->delete();
            $user->forceFill(['remember_token' => null])->save();
        }

        return back()->with('success', 'Person gespeichert.');
    }

    public function merge(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate(['into_id' => ['required', 'exists:users,id', Rule::notIn([$user->id])]]);
        $into = User::findOrFail($data['into_id']);
        PersonMerger::merge($user, $into);

        return back()->with('success', "{$user->name} wurde mit {$into->name} zusammengeführt.");
    }
}
