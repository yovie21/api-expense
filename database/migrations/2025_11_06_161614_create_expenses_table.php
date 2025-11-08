<?php

// database/migrations/xxxx_create_expenses_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            // Relasi: user_id yang membuat pengeluaran
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('description', 100);
            $table->decimal('amount', 10, 2); // Nominal uang
            $table->date('date');
            $table->timestamps();
        });
    }
    // ...
};