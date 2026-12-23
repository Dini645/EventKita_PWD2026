<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('users', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->string('email')->unique();
            $t->string('password_hash');
            $t->enum('role', ['admin', 'user'])->default('user');
            $t->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void { Schema::dropIfExists('users'); }
};
