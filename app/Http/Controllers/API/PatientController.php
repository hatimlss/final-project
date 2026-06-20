<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PatientController extends Controller
{
    public function index(Request $request)
    {
        $query = Patient::query()
            ->when($request->search, function ($q, $s) {
                $q->where(function ($sub) use ($s) {
                    $sub->where('nom', 'like', "%$s%")
                        ->orWhere('prenom', 'like', "%$s%")
                        ->orWhere('cin', 'like', "%$s%")
                        ->orWhere('telephone', 'like', "%$s%");
                });
            })
            ->when(isset($request->is_active), fn($q) =>
                $q->where('is_active', $request->boolean('is_active'))
            )
            ->latest();

        return response()->json(
            $query->paginate($request->per_page ?? 15)
        );
    }

    public function show(Patient $patient)
    {
        return response()->json(
            $patient->load([
                'appointments.doctor.user',
                'consultations.ordonnances.medicaments',
            ])
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom'                 => 'required|string|max:80',
            'prenom'              => 'required|string|max:80',
            'cin'                 => 'required|string|max:20|unique:patients,cin',
            'date_naissance'      => 'nullable|date|before:today',
            'sexe'                => 'required|in:M,F,autre',
            'telephone'           => 'nullable|string|max:20',
            'email'               => 'nullable|email',
            'adresse'             => 'nullable|string',
            'ville'               => 'nullable|string|max:80',
            'groupe_sanguin'      => 'nullable|in:A+,A-,B+,B-,AB+,AB-,O+,O-',
            'description_maladie' => 'nullable|string',
        ]);

        $patient = Patient::create($data);

        return response()->json($patient, 201);
    }

    public function update(Request $request, Patient $patient)
    {
        $data = $request->validate([
            'nom'                 => 'sometimes|string|max:80',
            'prenom'              => 'sometimes|string|max:80',
            'cin'                 => [
                'sometimes',
                'string',
                'max:20',
                Rule::unique('patients')->ignore($patient->id),
            ],
            'date_naissance'      => 'nullable|date|before:today',
            'sexe'                => 'sometimes|in:M,F,autre',
            'telephone'           => 'nullable|string|max:20',
            'email'               => 'nullable|email',
            'adresse'             => 'nullable|string',
            'ville'               => 'nullable|string|max:80',
            'groupe_sanguin'      => 'nullable|in:A+,A-,B+,B-,AB+,AB-,O+,O-',
            'description_maladie' => 'nullable|string',
            'is_active'           => 'nullable|boolean',
        ]);

        $patient->update($data);

        return response()->json($patient->fresh());
    }

    public function destroy(Patient $patient)
    {
        $patient->update(['is_active' => false]);

        return response()->json([
            'message' => 'Patient désactivé.'
        ]);
    }

    public function history(Patient $patient)
    {
        return response()->json([
            'patient' => $patient,
            'appointments' => $patient->appointments()
                ->orderByDesc('date_rdv')
                ->get(),
            'consultations' => $patient->consultations()
                ->with('doctor.user', 'ordonnances.medicaments')
                ->orderByDesc('created_at')
                ->get()
        ]);
    }
}