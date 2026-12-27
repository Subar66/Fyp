<?php
declare(strict_types=1);

namespace RallyRank;

final class Http
{
    public static function json(int $status, array $body): never
    {
        http_response_code($status);
        header('Content-Type: application/json');
        echo json_encode($body, JSON_UNESCAPED_SLASHES);
        exit;
    }

    /** Requires a valid Bearer token; returns ['id' => int, 'role' => string]. */
    public static function authenticate(): array
    {
        $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
        if (!preg_match('/^Bearer\s+(.+)$/i', $header, $m)) {
            self::json(401, ['error' => 'Authentication required']);
        }
        $payload = Jwt::verify($m[1]);
        if ($payload === null) {
            self::json(401, ['error' => 'Invalid or expired token']);
        }
        // Same rule as Node: the role and status come from the database, and a token that was
        // logged out (its jti is in revoked_tokens) is refused.
        $query = Db::pdo()->prepare(
            'SELECT u.id, u.role FROM users u
             WHERE u.id = ? AND u.is_active
               AND NOT EXISTS (SELECT 1 FROM revoked_tokens r WHERE r.jti::text = ?)'
        );
        $query->execute([(int) $payload['sub'], $payload['jti']]);
        $user = $query->fetch();
        if ($user === false) {
            self::json(401, ['error' => 'Invalid or expired token']);
        }
        return ['id' => (int) $user['id'], 'role' => (string) $user['role']];
    }

    /** Role-based access control, same rules as the Node API. */
    public static function requireRole(array $user, string ...$allowed): void
    {
        if (!in_array($user['role'], $allowed, true)) {
            self::json(403, ['error' => 'Forbidden for your role']);
        }
    }
}
