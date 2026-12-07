<?php

use App\Http\Controllers\AdminUnlockController;
use App\Http\Controllers\AreaController;
use App\Http\Controllers\AttachmentController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\ThreadController;
use Illuminate\Support\Facades\Route;

Route::get('start', DashboardController::class)->name('dashboard');

Route::get('events', [EventController::class, 'index'])->name('events.index');
Route::get('events/{event}', [EventController::class, 'show'])->name('events.show');

Route::get('areas/{area}', [AreaController::class, 'show'])->name('areas.show');
Route::put('areas/{area}/notes', [AreaController::class, 'updateNotes'])->name('areas.notes');
Route::post('areas/{area}/join', [AreaController::class, 'join'])->name('areas.join');
Route::delete('areas/{area}/join', [AreaController::class, 'leave'])->name('areas.leave');

Route::get('areas/{area}/threads/create', [ThreadController::class, 'create'])->name('threads.create');
Route::post('areas/{area}/threads', [ThreadController::class, 'store'])->name('threads.store');
Route::get('threads/{thread}', [ThreadController::class, 'show'])->name('threads.show');
Route::put('threads/{thread}', [ThreadController::class, 'update'])->name('threads.update');
Route::post('threads/{thread}/decide', [ThreadController::class, 'decide'])->name('threads.decide');
Route::post('threads/{thread}/reopen', [ThreadController::class, 'reopen'])->name('threads.reopen');
Route::post('threads/{thread}/pin', [ThreadController::class, 'pin'])->name('threads.pin');
Route::delete('threads/{thread}', [ThreadController::class, 'destroy'])->name('threads.destroy');

Route::post('threads/{thread}/posts', [PostController::class, 'store'])->name('posts.store');
Route::put('posts/{post}', [PostController::class, 'update'])->name('posts.update');
Route::delete('posts/{post}', [PostController::class, 'destroy'])->name('posts.destroy');

Route::get('attachments/{attachment}', [AttachmentController::class, 'show'])->name('attachments.show');

Route::get('admin/unlock', [AdminUnlockController::class, 'create'])->name('admin.unlock');
Route::post('admin/unlock', [AdminUnlockController::class, 'store'])->middleware('throttle:20,1');
Route::post('admin/lock', [AdminUnlockController::class, 'destroy'])->name('admin.lock');
