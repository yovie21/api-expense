<?php

/// app/Models/User.php

namespace App\Models;


// Perbaikan 1
use Illuminate\Foundation\Auth\User as Authenticatable; 
// Perbaikan 2
use Illuminate\Notifications\Notifiable; 
// Dari materi
use Laravel\Sanctum\HasApiTokens; 



class User extends Authenticatable
{
    // BARIS INI (BARIS 8) HARUS SEPERTI INI
    use HasApiTokens, Notifiable; 
    
    // Dari materi
    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    // Dari materi
    protected $hidden = [
        'password',
        'remember_token',
    ];

    // Tambahan relasi Expenses (ini baik-baik saja)
    public function expenses()
    {
        return $this->hasMany(Expense::class);
    }
}