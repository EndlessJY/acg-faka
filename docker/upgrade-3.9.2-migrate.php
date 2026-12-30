<?php
declare(strict_types=1);

/**
 * Idempotent CLI migration script for controlled container upgrade 3.8.7 -> 3.9.2.
 * Replays upstream Version388..Version392 Update::handle() database & dictionary steps
 * and syncs /data/config/app.php + /data/install/Install.sql + clears stale Smarty compiled views.
 *
 * Execute inside container as www-data:
 *   su -s /bin/sh www-data -c "php /usr/local/share/acg-faka/upgrade-3.9.2-migrate.php"
 */

require '/var/www/html/kernel/Console.php';

use Illuminate\Database\Capsule\Manager;

final class ControlledUpgrade392
{
    private const INDEX_MAX_ROWS = 2000000;

    public static function run(): array
    {
        $report = [
            'indexes' => [],
            'broken_avatars_reset' => 0,
            'lang_changed' => 0,
            'views_cleared' => 0,
            'version_before' => (string)(config('app')['version'] ?? ''),
            'version_after' => '',
        ];

        // 1. Version 3.8.9 DB indexes
        $indexes = [
            ['card', 'commodity_status', ['commodity_id', 'status']],
            ['card', 'create_time', ['create_time']],
            ['user', 'create_time', ['create_time']],
            ['user', 'login_ip', ['login_ip']],
            ['user_recharge', 'create_time', ['create_time']],
            ['cash', 'create_time', ['create_time']],
        ];
        foreach ($indexes as [$table, $name, $cols]) {
            $report['indexes']["{$table}.{$name}"] = self::addIndexIfMissing($table, $name, $cols);
        }

        // 2. Version 3.9.0 avatar sanitization
        $report['broken_avatars_reset'] = self::resetBrokenAvatars();

        // 3. Version 3.8.8 - 3.9.2 cumulative language pack import (preserves status=2 owner translations)
        $report['lang_changed'] = self::importLanguagePacks();

        // 4. Sync /data/install/Install.sql from /opt/acg-skel/install/Install.sql
        if (is_file('/opt/acg-skel/install/Install.sql') && is_dir(BASE_PATH . '/kernel/Install')) {
            @copy('/opt/acg-skel/install/Install.sql', BASE_PATH . '/kernel/Install/Install.sql');
        }

        // 5. Update /data/config/app.php version to 3.9.2
        setConfig(['version' => '3.9.2'], BASE_PATH . '/config/app.php');

        // 6. Clear compiled Smarty template views in /data/runtime/view
        $viewDir = BASE_PATH . '/runtime/view';
        if (is_dir($viewDir)) {
            foreach (glob($viewDir . '/*') ?: [] as $file) {
                if (is_file($file) && @unlink($file)) {
                    $report['views_cleared']++;
                }
            }
        }

        if (function_exists('opcache_reset')) {
            @opcache_reset();
        }

        $appCfg = include BASE_PATH . '/config/app.php';
        $report['version_after'] = (string)($appCfg['version'] ?? '');
        return $report;
    }

    /**
     * @param string[] $columns
     */
    private static function addIndexIfMissing(string $table, string $name, array $columns): string
    {
        $schema = Manager::schema();
        if (!$schema->hasTable($table)) {
            return 'table_missing';
        }
        foreach ($columns as $column) {
            if (!$schema->hasColumn($table, $column)) {
                return "column_missing:{$column}";
            }
        }
        $full = (string)Manager::connection()->getTablePrefix() . $table;
        $existing = [];
        foreach (Manager::select("SHOW INDEX FROM `{$full}`") as $row) {
            $existing[(string)$row->Key_name][(int)$row->Seq_in_index] = (string)$row->Column_name;
        }
        foreach ($existing as $key => $indexColumns) {
            ksort($indexColumns);
            if ($key === $name || array_slice(array_values($indexColumns), 0, count($columns)) === $columns) {
                return 'already_exists';
            }
        }
        $stat = Manager::select(
            'SELECT TABLE_ROWS AS n FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?',
            [$full]
        );
        $rows = (int)($stat[0]->n ?? 0);
        if ($rows > self::INDEX_MAX_ROWS) {
            return 'skipped_large_table';
        }
        $definition = "ADD INDEX `{$name}`(" . implode(', ', array_map(static fn(string $c): string => "`{$c}` ASC", $columns)) . ') USING BTREE';
        try {
            Manager::statement("ALTER TABLE `{$full}` {$definition}, ALGORITHM=INPLACE, LOCK=NONE");
            return 'created_inplace';
        } catch (\Throwable $e) {
            if ($rows <= 200000) {
                Manager::statement("ALTER TABLE `{$full}` {$definition}");
                return 'created_standard';
            }
            return 'failed:' . $e->getMessage();
        }
    }

    private static function resetBrokenAvatars(): int
    {
        if (!Manager::schema()->hasTable('user')) {
            return 0;
        }
        return (int)Manager::table('user')->where(static function ($query): void {
            foreach (['[%', '{%', '%"%', '%<%', '%>%'] as $pattern) {
                $query->orWhere('avatar', 'like', $pattern);
            }
        })->update(['avatar' => '/favicon.ico']);
    }

    private static function importLanguagePacks(): int
    {
        if (!Manager::schema()->hasTable('lang')) {
            return 0;
        }
        $changed = 0;
        foreach (['zh-tw', 'en', 'ja'] as $lang) {
            $changed += self::importLanguagePack(BASE_PATH . "/assets/lang/{$lang}.json", $lang);
        }
        \Kernel\Util\Lang::rebuild();
        return $changed;
    }

    private static function importLanguagePack(string $file, string $lang): int
    {
        $changed = 0;
        $pack = is_file($file) ? json_decode((string)file_get_contents($file), true) : null;
        if (!is_array($pack)) {
            return 0;
        }
        $now = date('Y-m-d H:i:s');
        $rows = [];
        foreach ($pack as $source => $text) {
            $source = (string)$source;
            $text = is_array($text) ? ($text['text'] ?? '') : $text;
            if ($source === '' || !is_string($text) || trim($text) === '') {
                continue;
            }
            $hash = md5($source);
            $rows[$hash] = [
                'hash' => $hash,
                'source' => $source,
                'lang' => $lang,
                'text' => trim($text),
                'scene' => 'tpl',
                'status' => 2,
                'create_time' => $now,
                'update_time' => $now,
            ];
        }
        foreach (array_chunk($rows, 500, true) as $chunk) {
            $changed += (int)Manager::table('lang')->insertOrIgnore(array_values($chunk));
            $changed += self::fillUnconfirmedRows($lang, $chunk, $now);
        }
        return $changed;
    }

    /**
     * @param array<string, array<string, mixed>> $rows
     */
    private static function fillUnconfirmedRows(string $lang, array $rows, string $now): int
    {
        $pending = Manager::table('lang')
            ->where('lang', $lang)
            ->where('status', '<', 2)
            ->whereIn('hash', array_keys($rows))
            ->get(['id', 'hash', 'scene']);
        if ($pending->isEmpty()) {
            return 0;
        }

        return (int)Manager::connection()->transaction(static function () use ($pending, $rows, $now): int {
            $updated = 0;
            foreach ($pending as $row) {
                $scene = (string)$row->scene;
                $updated += (int)Manager::table('lang')
                    ->where('id', $row->id)
                    ->where('status', '<', 2)
                    ->update([
                        'text' => $rows[$row->hash]['text'],
                        'status' => 2,
                        'scene' => in_array($scene, ['tpl', 'js', 'api', 'meta'], true) ? $scene : 'tpl',
                        'update_time' => $now,
                    ]);
            }
            return $updated;
        });
    }
}

echo json_encode(ControlledUpgrade392::run(), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . PHP_EOL;
