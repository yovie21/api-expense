<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Expense;
use Illuminate\Support\Facades\Auth;

class ExpenseController extends Controller
{
    // 🔹 Menyimpan pengeluaran baru
    public function store(Request $request)
    {
        $validated = $request->validate([
            'description' => 'required|string',
            'amount' => 'required|numeric',
            'date' => 'required|date',
        ]);

        $expense = Expense::create([
            'description' => $validated['description'],
            'amount' => $validated['amount'],
            'date' => $validated['date'],
            'user_id' => Auth::id(),
        ]);

        return response()->json($expense, 201);
    }

    // 🔹 Menampilkan semua expense milik user login
    public function index()
    {
        $expenses = Expense::where('user_id', Auth::id())->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar pengeluaran berhasil diambil',
            'data' => $expenses
        ]);
    }

    // 🔹 Update data pengeluaran
    public function update(Request $request, $id)
    {
        $expense = Expense::where('id', $id)
                          ->where('user_id', Auth::id())
                          ->first();

        if (!$expense) {
            return response()->json(['error' => 'Data tidak ditemukan'], 404);
        }

        $validated = $request->validate([
            'description' => 'sometimes|string',
            'amount' => 'sometimes|numeric',
            'date' => 'sometimes|date',
        ]);

        $expense->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Data berhasil diperbarui',
            'data' => $expense
        ]);
    }

    // 🔹 Hapus data pengeluaran
    public function destroy($id)
    {
        $expense = Expense::where('id', $id)
                          ->where('user_id', Auth::id())
                          ->first();

        if (!$expense) {
            return response()->json(['error' => 'Data tidak ditemukan'], 404);
        }

        $expense->delete();

        return response()->json(['success' => true, 'message' => 'Data berhasil dihapus']);
    }
    public function show($id)
    {
        $expense = Expense::where('user_id', Auth::id())->find($id);

        if (!$expense) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak ditemukan atau tidak punya akses'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Detail pengeluaran berhasil diambil',
            'data' => $expense
        ]);
    }
}
