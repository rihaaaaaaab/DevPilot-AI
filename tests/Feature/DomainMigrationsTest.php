<?php

use Illuminate\Support\Facades\Schema;

test('domain migrations create all expected tables', function () {
    $tables = [
        'clients',
        'projects',
        'project_user',
        'tasks',
        'comments',
        'documents',
        'meetings',
        'ai_generations',
        'permissions',
        'roles',
        'model_has_permissions',
        'model_has_roles',
        'role_has_permissions',
    ];

    foreach ($tables as $table) {
        expect(Schema::hasTable($table))->toBeTrue("Table [{$table}] should exist.");
    }
});

test('projects table has status and priority indexes', function () {
    $indexes = Schema::getIndexes('projects');

    $indexColumns = collect($indexes)->pluck('columns')->map(fn (array $columns) => $columns[0] ?? null);

    expect($indexColumns)->toContain('status', 'priority');
});

test('tasks table has status and priority indexes', function () {
    $indexes = Schema::getIndexes('tasks');

    $indexColumns = collect($indexes)->pluck('columns')->map(fn (array $columns) => $columns[0] ?? null);

    expect($indexColumns)->toContain('status', 'priority');
});

test('project_user pivot has unique project and user constraint', function () {
    $indexes = Schema::getIndexes('project_user');

    $hasUniqueConstraint = collect($indexes)->contains(
        fn (array $index) => $index['unique'] === true
            && collect($index['columns'])->sort()->values()->all() === ['project_id', 'user_id'],
    );

    expect($hasUniqueConstraint)->toBeTrue();
});
