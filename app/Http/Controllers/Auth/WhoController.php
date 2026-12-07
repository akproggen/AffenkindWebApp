<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\Access;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** Schritt 2: "Wer bist du?" – Namen aus der Liste wählen oder neu anlegen. */
class WhoController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('auth/who', [
            'people' => User::query()->where('is_active', true)->orderBy('name')->get()
                ->map(fn (User $u) => $u->toPerson()),
        ]);
    }

    public function select(Request $request, User $user): RedirectResponse
    {
        abort_unless($user->is_active, 404);

        return $this->loginAs($request, $user);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:40', 'regex:/^[\pL\pN ._\-]+$/u'],
        ], [
            'name.regex' => 'Bitte nur Buchstaben, Zahlen, Leerzeichen, Punkt, Binde- oder Unterstrich.',
        ]);

        $name = preg_replace('/\s+/', ' ', trim($data['name']));
        if (User::findByNameInsensitive($name)) {
            throw ValidationException::withMessages([
                'name' => 'Diesen Namen gibt es schon. Wähle ihn oben aus der Liste.',
            ]);
        }

        $user = User::create([
            'name' => $name,
            'color' => User::COLORS[array_rand(User::COLORS)],
        ]);

        return $this->loginAs($request, $user);
    }

    /** Person wechseln: Person abmelden, Gruppenzugang behalten. */
    public function switch(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        $request->session()->put(Access::SESSION_GROUP, true);

        return redirect()->route('who');
    }

    private function loginAs(Request $request, User $user): RedirectResponse
    {
        Auth::login($user, remember: true);
        $request->session()->regenerate();
        $request->session()->put(Access::SESSION_GROUP, true);
        $user->forceFill(['last_seen_at' => now()])->save();

        return redirect()->intended(route('dashboard'));
    }
}
