<?php

namespace App\Http\Controllers;

use App\Support\Access;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** Admin-Modus mit zweitem Passwort freischalten (gilt für die Sitzung, max. 12 h). */
class AdminUnlockController extends Controller
{
    public function create(): Response|RedirectResponse
    {
        if (Access::isAdmin()) {
            return redirect()->route('admin.index');
        }

        return Inertia::render('admin/unlock');
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate(['password' => ['required', 'string']]);

        $key = 'admin-unlock:'.$request->user()->id.'|'.$request->ip();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            throw ValidationException::withMessages([
                'password' => 'Zu viele Versuche. Bitte warte '.RateLimiter::availableIn($key).' Sekunden.',
            ]);
        }

        if (! Access::checkAdminPassword($request->string('password'))) {
            RateLimiter::hit($key, 60);
            throw ValidationException::withMessages(['password' => 'Das Admin-Passwort stimmt nicht.']);
        }

        RateLimiter::clear($key);
        Access::unlockAdmin();

        return redirect()->intended(route('admin.index'));
    }

    public function destroy(): RedirectResponse
    {
        Access::lockAdmin();

        return redirect()->route('dashboard')->with('success', 'Admin-Modus beendet.');
    }
}
