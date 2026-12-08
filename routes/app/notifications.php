<?php

use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PushSubscriptionController;
use Illuminate\Support\Facades\Route;

Route::get('notifications', [NotificationController::class, 'index'])->name('notifications.index');
Route::post('notifications/read-all', [NotificationController::class, 'readAll'])->name('notifications.readAll');
Route::post('notifications/{id}/read', [NotificationController::class, 'read'])->name('notifications.read');

Route::post('push/subscribe', [PushSubscriptionController::class, 'store'])->name('push.subscribe');
Route::delete('push/subscribe', [PushSubscriptionController::class, 'destroy'])->name('push.unsubscribe');
Route::post('push/test', [PushSubscriptionController::class, 'test'])->name('push.test');
