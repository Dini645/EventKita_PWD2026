<?php

namespace App\Providers;

use App\Auth\JwtGuard;
use App\Support\JwtService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(JwtService::class);
        config(['auth.guards.jwt' => ['driver' => 'jwt', 'provider' => 'users']]);
    }

    public function boot(): void
    {
        Auth::extend('jwt', function ($app, $name, array $config) {
            return new JwtGuard(
                Auth::createUserProvider($config['provider']),
                $app['request'],
                $app->make(JwtService::class)
            );
        });
    }
}
