<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\AreaController;
use App\Http\Controllers\Admin\EventController;
use App\Http\Controllers\Admin\PasswordController;
use App\Http\Controllers\Admin\PersonController;
use Illuminate\Support\Facades\Route;

// Präfix "admin/" und Namen "admin." kommen aus routes/web.php
Route::get('/', [AdminController::class, 'index'])->name('index');

Route::get('events/create', [EventController::class, 'create'])->name('events.create');
Route::post('events', [EventController::class, 'store'])->name('events.store');
Route::get('events/{event}/edit', [EventController::class, 'edit'])->name('events.edit');
Route::put('events/{event}', [EventController::class, 'update'])->name('events.update');
Route::delete('events/{event}', [EventController::class, 'destroy'])->name('events.destroy');

Route::post('events/{event}/areas', [AreaController::class, 'store'])->name('areas.store');
Route::put('areas/{area}', [AreaController::class, 'update'])->name('areas.update');
Route::post('areas/{area}/move', [AreaController::class, 'move'])->name('areas.move');
Route::delete('areas/{area}', [AreaController::class, 'destroy'])->name('areas.destroy');

Route::get('people', [PersonController::class, 'index'])->name('people.index');
Route::put('people/{user}', [PersonController::class, 'update'])->name('people.update');
Route::post('people/{user}/merge', [PersonController::class, 'merge'])->name('people.merge');

Route::get('passwords', [PasswordController::class, 'edit'])->name('passwords.edit');
Route::put('passwords', [PasswordController::class, 'update'])->name('passwords.update');
