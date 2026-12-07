<?php

namespace App\Http\Controllers;

use App\Models\Attachment;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AttachmentController extends Controller
{
    /** Liefert Anhänge nur angemeldet aus; Bilder und PDFs inline, alles andere als Download. */
    public function show(Attachment $attachment): StreamedResponse
    {
        $inline = $attachment->isImage() || $attachment->mime === 'application/pdf';
        $disposition = $inline ? 'inline' : 'attachment';

        return Storage::disk('local')->response($attachment->path, $attachment->original_name, [
            'Content-Type' => $inline ? $attachment->mime : 'application/octet-stream',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, max-age=86400',
        ], $disposition);
    }
}
