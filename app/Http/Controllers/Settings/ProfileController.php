<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** Eigene Einstellungen: Spitzname, Farbe, Benachrichtigungen. */
class ProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        return Inertia::render('settings/profile', [
            'colors' => User::COLORS,
            'notifyLevel' => $request->user()->notify_level,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:40', 'regex:/^[\pL\pN ._\-]+$/u'],
            'color' => ['required', Rule::in(User::COLORS)],
            'notify_level' => ['required', Rule::in(User::NOTIFY_LEVELS)],
        ]);
        $data['name'] = preg_replace('/\s+/', ' ', trim($data['name']));

        $existing = User::findByNameInsensitive($data['name']);
        if ($existing && $existing->id !== $user->id) {
            throw ValidationException::withMessages(['name' => 'Diesen Namen hat schon jemand.']);
        }

        $user->update($data);

        return back()->with('success', 'Gespeichert.');
    }
}
