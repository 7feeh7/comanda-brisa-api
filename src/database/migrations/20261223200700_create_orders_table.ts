import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('orders', (table) => {
        table.uuid('id').primary();
        table
            .uuid('establishment_id')
            .notNullable()
            .references('establishments.id')
            .onDelete('RESTRICT');
        table
            .uuid('bill_id')
            .notNullable()
            .references('bills.id')
            .onDelete('RESTRICT');
        table
            .uuid('waiter_id')
            .notNullable()
            .references('employees.id')
            .onDelete('RESTRICT');
        table.timestamps(true, true);
        table.index('bill_id');
    });

    await knex.raw(`
        CREATE TRIGGER set_orders_updated_at
        BEFORE UPDATE ON orders
        FOR EACH ROW EXECUTE FUNCTION set_updated_at()
    `);
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable('orders');
}
