<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Support\Access;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** Schritt 1: gemeinsames Gruppenpasswort. */
class LoginController extends Controller
{
    public function create(Request $request): Response|RedirectResponse
    {
        if ($request->session()->get(Access::SESSION_GROUP)) {
            return redirect()->route('who');
        }

        return Inertia::render('auth/login', [
            'configured' => Access::isConfigured(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate(['password' => ['required', 'string']]);

        $key = 'group-login:'.$request->ip();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            $seconds = RateLimiter::availableIn($key);
            throw ValidationException::withMessages([
                'password' => "Zu viele Versuche. Bitte warte {$seconds} Sekunden.",
            ]);
        }

        if (! Access::checkGroupPassword($request->string('password'))) {
            RateLimiter::hit($key, 60);
            throw ValidationException::withMessages(['password' => 'Das Passwort stimmt nicht.']);
        }

        RateLimiter::clear($key);
        $request->session()->regenerate();
        $request->session()->put(Access::SESSION_GROUP, true);

        return redirect()->route('who');
    }

    /** Komplett abmelden (Gruppenzugang und Person). */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }
}
