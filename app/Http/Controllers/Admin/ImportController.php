<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Support\MetricsImporter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ImportController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/import', ['report' => session('import_report')]);
    }

    public function template(): StreamedResponse
    {
        return response()->streamDownload(fn () => print (MetricsImporter::template()), 'wao-import-vorlage.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'file' => ['required', 'file', 'max:2048'],
            'dry_run' => ['nullable', 'boolean'],
        ], ['file.required' => 'Bitte wähle eine CSV-Datei aus.']);

        $report = MetricsImporter::run((string) file_get_contents($request->file('file')->getRealPath()), (bool) ($data['dry_run'] ?? false));

        return redirect()->route('admin.import.index')->with('import_report', $report);
    }
}
