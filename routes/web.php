<?php

use Illuminate\Support\Facades\Route;

Route::redirect('/', '/start');

Route::middleware('auth')->group(function () {
    // Jede Funktion hat ihre eigene Routendatei unter routes/app/ (leichter zu prüfen und zu erweitern).
    foreach (glob(__DIR__.'/app/*.php') as $file) {
        require $file;
    }

    Route::middleware('admin')->prefix('admin')->name('admin.')->group(function () {
        foreach (glob(__DIR__.'/admin/*.php') as $file) {
            require $file;
        }
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
