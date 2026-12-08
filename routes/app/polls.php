<?php

use App\Http\Controllers\PollController;
use Illuminate\Support\Facades\Route;

Route::get('events/{event}/polls', [PollController::class, 'event'])->name('polls.event');
Route::get('areas/{area}/polls/create', [PollController::class, 'create'])->name('polls.create');
Route::post('areas/{area}/polls', [PollController::class, 'store'])->name('polls.store');
Route::get('polls/{poll}', [PollController::class, 'show'])->name('polls.show');
Route::post('polls/{poll}/vote', [PollController::class, 'vote'])->name('polls.vote');
Route::post('polls/{poll}/close', [PollController::class, 'close'])->name('polls.close');
Route::delete('polls/{poll}', [PollController::class, 'destroy'])->name('polls.destroy');
