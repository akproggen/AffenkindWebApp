<?php

namespace App\Http\Middleware;

use App\Support\Access;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Für die "Wer bist du?"-Seite: Gruppenpasswort muss in dieser Sitzung eingegeben worden sein. */
class EnsureGroupAccess
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()) {
            return redirect()->route('dashboard');
        }

        if (! $request->session()->get(Access::SESSION_GROUP)) {
            return redirect()->route('login');
        }

        return $next($request);
    }
}
