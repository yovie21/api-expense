<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\User;

class Expense extends Model
{
    protected $fillable = ['description', 'amount', 'date', 'user_id'];

    protected $casts = [
        'date' => 'date:Y-m-d', // Format tanggal jadi "YYYY-MM-DD"
        'amount' => 'float',    // Hilangkan desimal jika .00
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
