<?php

use App\Http\Controllers\Admin\ImportController;
use App\Http\Controllers\Admin\MetricController;
use Illuminate\Support\Facades\Route;

Route::get('metrics', [MetricController::class, 'index'])->name('metrics.index');
Route::post('metrics', [MetricController::class, 'store'])->name('metrics.store');
Route::put('metrics/{metric}', [MetricController::class, 'update'])->name('metrics.update');
Route::post('metrics/{metric}/move', [MetricController::class, 'move'])->name('metrics.move');
Route::delete('metrics/{metric}', [MetricController::class, 'destroy'])->name('metrics.destroy');

Route::get('import', [ImportController::class, 'index'])->name('import.index');
Route::get('import/template', [ImportController::class, 'template'])->name('import.template');
Route::post('import', [ImportController::class, 'store'])->name('import.store');
