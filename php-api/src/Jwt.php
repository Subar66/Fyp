<?php
declare(strict_types=1);

namespace RallyRank;

/** Verifies HS256 tokens signed by the Node API (same JWT_SECRET). */
final class Jwt
{
    public static function verify(string $token): ?array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }
        [$h, $p, $s] = $parts;
        $header = json_decode(self::b64d($h), true);
        if (!is_array($header) || ($header['alg'] ?? '') !== 'HS256') {
            return null; // refuse "none" and any other algorithm
        }
        $expected = self::b64e(hash_hmac('sha256', "$h.$p", Config::jwtSecret(), true));
        if (!hash_equals($expected, $s)) {
            return null;
        }
        $payload = json_decode(self::b64d($p), true);
        if (!is_array($payload)) {
            return null;
        }
        if (!isset($payload['exp']) || (int) $payload['exp'] <= time()) {
            return null;
        }
        if (!isset($payload['sub']) || !is_string($payload['jti'] ?? null)) {
            return null;
        }
        return $payload;
    }

    private static function b64d(string $s): string
    {
        return (string) base64_decode(strtr($s, '-_', '+/'), false);
    }

    private static function b64e(string $s): string
    {
        return rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
    }
}
