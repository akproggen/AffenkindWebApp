<?php

namespace Tests;

use App\Models\User;
use App\Support\Access;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    /** Als Person anmelden (Gruppenzugang inklusive). */
    protected function person(?User $user = null): User
    {
        $user ??= User::factory()->create();
        $this->actingAs($user)->withSession([Access::SESSION_GROUP => true]);

        return $user;
    }

    /** Als Person mit freigeschaltetem Admin-Modus anmelden. */
    protected function admin(?User $user = null): User
    {
        $user = $this->person($user);
        $this->withSession([Access::SESSION_GROUP => true, Access::SESSION_ADMIN => time() + 3600]);

        return $user;
    }
}
