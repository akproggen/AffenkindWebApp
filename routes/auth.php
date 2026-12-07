<?php

use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\WhoController;
use App\Http\Middleware\EnsureGroupAccess;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->group(function () {
    Route::get('login', [LoginController::class, 'create'])->name('login');
    Route::post('login', [LoginController::class, 'store'])->middleware('throttle:20,1');
});

Route::middleware(EnsureGroupAccess::class)->group(function () {
    Route::get('wer-bist-du', [WhoController::class, 'index'])->name('who');
    Route::post('wer-bist-du', [WhoController::class, 'store'])->middleware('throttle:20,1')->name('who.store');
    Route::post('wer-bist-du/{user}', [WhoController::class, 'select'])->name('who.select');
});

Route::middleware('auth')->group(function () {
    Route::post('person-wechseln', [WhoController::class, 'switch'])->name('who.switch');
    Route::post('logout', [LoginController::class, 'destroy'])->name('logout');
});
