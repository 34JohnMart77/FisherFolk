<?php

namespace App\Http\Controllers;

use App\Models\AssistanceRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class AssistanceRequestController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'type' => ['required', 'string', 'in:'.implode(',', AssistanceRequest::TYPES)],
            'details' => ['required', 'string', 'min:20', 'max:2000'],
        ]);

        $request->user()->assistanceRequests()->create($validated);

        return redirect()->route('dashboard')->with('success', 'Your assistance request has been submitted.');
    }
}
