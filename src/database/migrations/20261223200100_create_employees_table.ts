import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('employees', (table) => {
        table.uuid('id').primary();
        table
            .uuid('establishment_id')
            .notNullable()
            .references('establishments.id')
            .onDelete('RESTRICT');
        table.text('name').notNullable();
        table.text('phone').notNullable().unique();
        table.text('pin_hash').notNullable();
        table.text('role').notNullable();
        table.boolean('active').notNullable().defaultTo(true);
        table.integer('failed_login_attempts').notNullable().defaultTo(0);
        table.timestamp('locked_until');
        table.timestamps(true, true);
        table.index('establishment_id');
        table.check(
            "role IN ('WAITER', 'KITCHEN', 'OWNER')",
            [],
            'employees_role_check',
        );
    });

    await knex.raw(`
        CREATE TRIGGER set_employees_updated_at
        BEFORE UPDATE ON employees
        FOR EACH ROW EXECUTE FUNCTION set_updated_at()
    `);
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable('employees');
}
