<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('events', function (Blueprint $t) {
            $t->id();
            $t->foreignId('category_id')->constrained('categories')->restrictOnDelete();
            $t->string('title');
            $t->text('description');
            $t->string('location');
            $t->dateTime('event_date');
            $t->unsignedInteger('quota');
            $t->enum('status', ['open', 'closed', 'cancelled'])->default('open');
            $t->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void { Schema::dropIfExists('events'); }
};
