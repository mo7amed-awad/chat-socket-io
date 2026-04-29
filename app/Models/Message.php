<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    protected $fillable = [
        'sender_id',
        'receiver_id',
        'message',
    ];

    /**
     * علاقة الرسالة بالمرسل
     */
    public function sender()
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    /**
     * علاقة الرسالة بالمستلم
     */
    public function receiver()
    {
        return $this->belongsTo(User::class, 'receiver_id');
    }
}
