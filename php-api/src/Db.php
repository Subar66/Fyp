<?php
declare(strict_types=1);

namespace RallyRank;

use PDO;

final class Db
{
    private static ?PDO $pdo = null;

    public static function pdo(): PDO
    {
        if (self::$pdo === null) {
            $u = parse_url(Config::databaseUrl());
            $dsn = sprintf(
                'pgsql:host=%s;port=%d;dbname=%s',
                $u['host'] ?? 'localhost',
                $u['port'] ?? 5432,
                ltrim($u['path'] ?? '/rallyrank', '/')
            );
            self::$pdo = new PDO($dsn, urldecode($u['user'] ?? ''), urldecode($u['pass'] ?? ''), [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false, // real prepared statements (SQL-injection safe)
                PDO::ATTR_TIMEOUT => 2,
            ]);
        }
        return self::$pdo;
    }

    public static function isUp(): bool
    {
        try {
            self::pdo()->query('SELECT 1');
            return true;
        } catch (\Throwable) {
            return false;
        }
    }
}
