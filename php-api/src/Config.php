<?php
declare(strict_types=1);

namespace RallyRank;

/**
 * Settings come from real environment variables first, then from ../server/.env,
 * so the Node API and the PHP API share ONE database URL and ONE JWT secret.
 */
final class Config
{
    private static ?array $fileValues = null;

    public static function get(string $key, ?string $default = null): ?string
    {
        $env = getenv($key);
        if ($env !== false && $env !== '') {
            return $env;
        }
        return self::fileValues()[$key] ?? $default;
    }

    private static function fileValues(): array
    {
        if (self::$fileValues !== null) {
            return self::$fileValues;
        }
        self::$fileValues = [];
        $path = dirname(__DIR__, 2) . '/server/.env';
        if (is_readable($path)) {
            foreach (file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
                $line = trim($line);
                if ($line === '' || $line[0] === '#' || !str_contains($line, '=')) {
                    continue;
                }
                [$k, $v] = explode('=', $line, 2);
                self::$fileValues[trim($k)] = trim($v, " \t\"'");
            }
        }
        return self::$fileValues;
    }

    public static function jwtSecret(): string
    {
        return self::get('JWT_SECRET', 'dev-only-secret');
    }

    public static function databaseUrl(): string
    {
        return self::get('DATABASE_URL', 'postgres://rallyrank:rallyrank@localhost:5432/rallyrank');
    }
}
