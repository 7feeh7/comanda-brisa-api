import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('bills', (table) => {
        table.uuid('id').primary();
        table
            .uuid('establishment_id')
            .notNullable()
            .references('establishments.id')
            .onDelete('RESTRICT');
        table
            .uuid('table_id')
            .notNullable()
            .references('tables.id')
            .onDelete('RESTRICT');
        table
            .uuid('waiter_id')
            .notNullable()
            .references('employees.id')
            .onDelete('RESTRICT');
        table.text('status').notNullable().defaultTo('OPEN');
        table.timestamp('opened_at').notNullable();
        table.timestamp('closed_at');
        table
            .uuid('closed_by_employee_id')
            .references('employees.id')
            .onDelete('RESTRICT');
        table.timestamps(true, true);
        table.index(['establishment_id', 'status', 'opened_at']);
        table.check(
            "status IN ('OPEN', 'CLOSED', 'CANCELED')",
            [],
            'bills_status_check',
        );
    });

    await knex.raw(`
        CREATE UNIQUE INDEX bills_table_id_open_unique
        ON bills (table_id) WHERE status = 'OPEN'
    `);
    await knex.raw(`
        CREATE TRIGGER set_bills_updated_at
        BEFORE UPDATE ON bills
        FOR EACH ROW EXECUTE FUNCTION set_updated_at()
    `);
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable('bills');
}
