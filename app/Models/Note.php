<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class Note extends Model
{
    protected $fillable = [
        'user_id',
        'client_id',
        'title',
        'content',
        'color',
        'is_pinned',
    ];

    protected $casts = [
        'is_pinned' => 'boolean',
    ];

    protected static function booted(): void
    {
        // Notes created from the web / seeder get a client_id automatically.
        static::creating(function (Note $note) {
            if (empty($note->client_id)) {
                $note->client_id = (string) Str::uuid();
            }
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
