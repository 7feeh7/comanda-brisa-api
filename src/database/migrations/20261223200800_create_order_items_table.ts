import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('order_items', (table) => {
        table.uuid('id').primary();
        table
            .uuid('establishment_id')
            .notNullable()
            .references('establishments.id')
            .onDelete('RESTRICT');
        table
            .uuid('order_id')
            .notNullable()
            .references('orders.id')
            .onDelete('RESTRICT');
        table
            .uuid('product_variation_id')
            .notNullable()
            .references('product_variations.id')
            .onDelete('RESTRICT');
        table
            .uuid('delivered_by_employee_id')
            .references('employees.id')
            .onDelete('RESTRICT');
        table.text('product_name').notNullable();
        table.text('variation_name').notNullable();
        table.decimal('unit_price', 10, 2).notNullable();
        table.integer('quantity').notNullable();
        table.text('note');
        table.text('destination').notNullable();
        table.text('status').notNullable().defaultTo('PENDING');
        table.timestamp('preparing_at');
        table.timestamp('ready_at');
        table.timestamp('delivered_at');
        table.timestamp('canceled_at');
        table.text('cancellation_reason');
        table
            .uuid('canceled_by_employee_id')
            .references('employees.id')
            .onDelete('RESTRICT');
        table.timestamps(true, true);
        table.index('order_id');
        table.index(['establishment_id', 'status', 'destination']);
        table.check('quantity > 0', [], 'order_items_quantity_check');
        table.check('unit_price >= 0', [], 'order_items_unit_price_check');
        table.check(
            "destination IN ('DIRECT', 'COUNTER', 'KITCHEN')",
            [],
            'order_items_destination_check',
        );
        table.check(
            "status IN ('PENDING', 'PREPARING', 'READY', 'DELIVERED', 'CANCELED')",
            [],
            'order_items_status_check',
        );
        table.check(
            "status <> 'CANCELED' OR (canceled_at IS NOT NULL AND cancellation_reason IS NOT NULL)",
            [],
            'order_items_cancellation_check',
        );
    });

    await knex.raw(`
        CREATE TRIGGER set_order_items_updated_at
        BEFORE UPDATE ON order_items
        FOR EACH ROW EXECUTE FUNCTION set_updated_at()
    `);
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable('order_items');
}
