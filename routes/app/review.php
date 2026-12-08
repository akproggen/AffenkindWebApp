<?php

use App\Http\Controllers\RetroController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\StatsController;
use Illuminate\Support\Facades\Route;

Route::get('events/{event}/review', [ReviewController::class, 'show'])->name('review.show');
Route::put('events/{event}/metrics', [ReviewController::class, 'saveMetrics'])->name('review.metrics');

Route::post('events/{event}/retro', [RetroController::class, 'store'])->name('retro.store');
Route::delete('retro/{item}', [RetroController::class, 'destroy'])->name('retro.destroy');
Route::post('retro/{item}/adopt', [RetroController::class, 'adopt'])->name('retro.adopt');

Route::get('stats', [StatsController::class, 'index'])->name('stats.index');
