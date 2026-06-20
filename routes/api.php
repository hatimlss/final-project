<?php

use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\DashboardController;
use App\Http\Controllers\API\DoctorController;
use App\Http\Controllers\API\ReceptionController;
use App\Http\Controllers\API\PatientController;
use App\Http\Controllers\API\AppointmentController;
use App\Http\Controllers\API\ConsultationController;
use App\Http\Controllers\API\OrdonnanceController;
use App\Http\Controllers\API\PaiementController;
use Illuminate\Support\Facades\Route;
 
Route::post('/login', [AuthController::class, 'login']);
 
Route::middleware('auth:sanctum')->group(function () {
 
    Route::post('/logout',          [AuthController::class, 'logout']);
    Route::get('/me',               [AuthController::class, 'me']);
    Route::put('/me/password',      [AuthController::class, 'updatePassword']);
 
    Route::get('/dashboard',        [DashboardController::class, 'index']);
 
    Route::get('/doctors',                          [DoctorController::class, 'index']);
    Route::get('/doctors/{doctor}',                 [DoctorController::class, 'show']);
    Route::get('/doctors/{doctor}/available-slots', [DoctorController::class, 'availableSlots']);
    Route::get('/doctors/{doctor}/stats',           [DoctorController::class, 'stats']);
 
    Route::middleware('role:admin')->group(function () {
        Route::post('/doctors',           [DoctorController::class, 'store']);
        Route::put('/doctors/{doctor}',   [DoctorController::class, 'update']);
        Route::delete('/doctors/{doctor}',[DoctorController::class, 'destroy']);
    });
 
    
    Route::get('/receptions',                       [ReceptionController::class, 'index']);
    Route::get('/receptions/{reception}',           [ReceptionController::class, 'show']);
 
    Route::middleware('role:admin')->group(function () {
        Route::post('/receptions',                  [ReceptionController::class, 'store']);
        Route::put('/receptions/{reception}',       [ReceptionController::class, 'update']);
        Route::delete('/receptions/{reception}',    [ReceptionController::class, 'destroy']);
    });
 
    Route::middleware('role:admin,reception,doctor')->group(function () {
        Route::get('/patients',                     [PatientController::class, 'index']);
        Route::get('/patients/{patient}',           [PatientController::class, 'show']);
        Route::get('/patients/{patient}/history',   [PatientController::class, 'history']);
    });
 
    Route::middleware('role:admin,reception')->group(function () {
        Route::post('/patients',                    [PatientController::class, 'store']);
        Route::put('/patients/{patient}',           [PatientController::class, 'update']);
        Route::delete('/patients/{patient}',        [PatientController::class, 'destroy']);
    });
 
    Route::get('/appointments',                     [AppointmentController::class, 'index']);
    Route::get('/appointments/today',               [AppointmentController::class, 'today']);
    Route::get('/appointments/calendar',            [AppointmentController::class, 'calendar']);
    Route::get('/appointments/{appointment}',       [AppointmentController::class, 'show']);
 
    Route::middleware('role:admin,reception')->group(function () {
        Route::post('/appointments',                [AppointmentController::class, 'store']);
        Route::put('/appointments/{appointment}',   [AppointmentController::class, 'update']);
        Route::delete('/appointments/{appointment}',[AppointmentController::class, 'destroy']);
    });
 
    Route::patch('/appointments/{appointment}/status', [AppointmentController::class, 'updateStatus']);
 
    Route::get('/consultations',                    [ConsultationController::class, 'index']);
    Route::get('/consultations/{consultation}',     [ConsultationController::class, 'show']);
 
    Route::middleware('role:admin,doctor')->group(function () {
        Route::post('/consultations',               [ConsultationController::class, 'store']);
        Route::put('/consultations/{consultation}', [ConsultationController::class, 'update']);
    });
 
    Route::get('/ordonnances',                      [OrdonnanceController::class, 'index']);
    Route::get('/ordonnances/{ordonnance}',         [OrdonnanceController::class, 'show']);
    Route::get('/ordonnances/{ordonnance}/print',   [OrdonnanceController::class, 'printData']);
 
    Route::middleware('role:admin,doctor')->group(function () {
        Route::post('/ordonnances',                 [OrdonnanceController::class, 'store']);
        Route::put('/ordonnances/{ordonnance}',     [OrdonnanceController::class, 'update']);
        Route::delete('/ordonnances/{ordonnance}',  [OrdonnanceController::class, 'destroy']);
    });
 
   
});