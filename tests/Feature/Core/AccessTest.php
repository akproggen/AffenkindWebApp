<?php

namespace Tests\Feature\Core;

use App\Models\User;
use App\Support\Access;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AccessTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Access::setGroupPassword('gruppe123', logoutEverybody: false);
        Access::setAdminPassword('admin12345');
    }

    public function test_guests_are_sent_to_login(): void
    {
        $this->get('/start')->assertRedirect('/login');
        $this->get('/wer-bist-du')->assertRedirect('/login');
        $this->get('/login')->assertOk();
    }

    public function test_wrong_group_password_is_rejected(): void
    {
        $this->post('/login', ['password' => 'falsch'])->assertSessionHasErrors('password');
        $this->assertGuest();
    }

    public function test_full_login_flow_with_existing_person(): void
    {
        $jonas = User::factory()->create(['name' => 'Jonas']);

        $this->post('/login', ['password' => 'gruppe123'])->assertRedirect('/wer-bist-du');
        $this->get('/wer-bist-du')->assertOk()->assertInertia(fn ($page) => $page->component('auth/who')->has('people', 1));
        $this->post("/wer-bist-du/{$jonas->id}")->assertRedirect('/start');

        $this->assertAuthenticatedAs($jonas);
        $this->get('/start')->assertOk();
    }

    public function test_new_person_can_be_created_but_names_are_unique_case_insensitive(): void
    {
        User::factory()->create(['name' => 'Jonas']);
        $this->withSession([Access::SESSION_GROUP => true]);

        $this->post('/wer-bist-du', ['name' => 'jonas'])->assertSessionHasErrors('name');
        $this->post('/wer-bist-du', ['name' => '  Mia  '])->assertRedirect('/start');

        $this->assertDatabaseHas('users', ['name' => 'Mia']);
        $this->assertAuthenticatedAs(User::where('name', 'Mia')->first());
    }

    public function test_login_is_rate_limited(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->post('/login', ['password' => 'falsch']);
        }
        $this->post('/login', ['password' => 'gruppe123'])->assertSessionHasErrors('password');
        $this->assertFalse((bool) session(Access::SESSION_GROUP));
    }

    public function test_switching_person_keeps_group_access(): void
    {
        $this->person();
        $this->post('/person-wechseln')->assertRedirect('/wer-bist-du');
        $this->assertGuest();
        $this->get('/wer-bist-du')->assertOk();
    }

    public function test_deactivated_person_is_logged_out(): void
    {
        $this->person(User::factory()->inactive()->create());
        $this->get('/start')->assertRedirect('/login');
    }

    public function test_admin_area_needs_admin_password(): void
    {
        $this->person();
        $this->get('/admin')->assertRedirect('/admin/unlock');
        $this->post('/admin/unlock', ['password' => 'falsch'])->assertSessionHasErrors('password');
        $this->post('/admin/unlock', ['password' => 'admin12345'])->assertRedirect('/admin');
        $this->get('/admin')->assertOk();
        $this->post('/admin/lock');
        $this->get('/admin')->assertRedirect('/admin/unlock');
    }

    public function test_changing_group_password_logs_out_everybody(): void
    {
        $other = User::factory()->create(['remember_token' => 'abc']);
        $this->admin();

        $this->put('/admin/passwords', [
            'group_password' => 'neu-neu-neu',
            'group_password_confirmation' => 'neu-neu-neu',
        ])->assertRedirect('/login');

        $this->assertGuest();
        $this->assertNull($other->fresh()->remember_token);
        $this->assertTrue(Access::checkGroupPassword('neu-neu-neu'));
    }
}
