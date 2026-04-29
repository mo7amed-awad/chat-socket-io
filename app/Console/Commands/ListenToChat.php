<?php

namespace App\Console\Commands;

use App\Models\Message;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Redis;

#[Signature('app:listen-to-chat')]
#[Description('Command description')]
class ListenToChat extends Command
{
    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('--- Rasel Worker Started: Watching Redis Queue ---');

        while (true) {
            $this->warn('Waiting for new messages...');

            $raw = Redis::blpop('chat_queue', 0);

            if ($raw && isset($raw[1])) {
                $data = json_decode($raw[1], true);

                if (is_string($data)) {
                    $data = json_decode($data, true);
                }

                if (isset($data['sender_id'], $data['receiver_id'], $data['message'])) {
                   Message::create([
                        'sender_id'   => $data['sender_id'],
                        'receiver_id' => $data['receiver_id'],
                        'message'     => $data['message'],
                    ]);

                    $this->info("✔ Success: Message saved from User {$data['sender_id']}");
                } else {
                    $this->error("Invalid data format received: " . $raw[1]);
                }
            }
        }
    }
}
