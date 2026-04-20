<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class SendAlertRequest extends FormRequest
{
    public function authorize()
    {
        return $this->user()->role === 'admin';
    }

    public function rules()
    {
        return [
            'title' => 'required|string',
            'body' => 'required|string',
            'type' => 'required|in:info,warning,emergency,announcement',
            'target_role' => 'required|in:all,admin,staff,attendee',
        ];
    }
}
