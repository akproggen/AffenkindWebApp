<?php

use App\Http\Controllers\GalleryController;
use App\Http\Controllers\MediaController;
use Illuminate\Support\Facades\Route;

Route::get('gallery', [GalleryController::class, 'index'])->name('gallery.index');
Route::get('events/{event}/gallery', [GalleryController::class, 'show'])->name('gallery.event');

Route::post('events/{event}/media', [MediaController::class, 'store'])->name('media.store');
Route::post('events/{event}/media/youtube', [MediaController::class, 'youtube'])->name('media.youtube');
Route::put('media/{media}', [MediaController::class, 'update'])->name('media.update');
Route::delete('media/{media}', [MediaController::class, 'destroy'])->name('media.destroy');
Route::get('media/{media}/{variant}', [MediaController::class, 'file'])->where('variant', 'thumb|display|original')->name('media.file');
