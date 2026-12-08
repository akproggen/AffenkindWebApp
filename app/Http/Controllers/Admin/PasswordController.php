<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Support\Access;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class PasswordController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('admin/passwords');
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'group_password' => ['nullable', 'string', 'min:6', 'max:200', 'confirmed'],
            'admin_password' => ['nullable', 'string', 'min:8', 'max:200', 'confirmed'],
        ]);

        if (! empty($data['admin_password'])) {
            Access::setAdminPassword($data['admin_password']);
        }

        if (! empty($data['group_password'])) {
            // Meldet alle Geräte ab, auch das eigene; danach neu anmelden.
            Access::setGroupPassword($data['group_password']);
            Auth::guard('web')->logout();
            $request->session()->invalidate();

            return redirect()->route('login');
        }

        return back()->with('success', 'Passwort geändert.');
    }
}
