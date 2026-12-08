<?php

use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Route;

Route::get('events/{event}/timeline', [TaskController::class, 'timeline'])->name('tasks.timeline');
Route::get('my-tasks', [TaskController::class, 'mine'])->name('tasks.mine');
Route::post('events/{event}/tasks', [TaskController::class, 'store'])->name('tasks.store');
Route::put('tasks/{task}', [TaskController::class, 'update'])->name('tasks.update');
Route::post('tasks/{task}/toggle', [TaskController::class, 'toggle'])->name('tasks.toggle');
Route::delete('tasks/{task}', [TaskController::class, 'destroy'])->name('tasks.destroy');
