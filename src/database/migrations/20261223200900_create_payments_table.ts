import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('payments', (table) => {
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
        table.text('method').notNullable();
        table.decimal('amount', 10, 2).notNullable();
        table.decimal('service_fee', 10, 2).notNullable().defaultTo('0');
        table.decimal('amount_received', 10, 2);
        table.decimal('change_amount', 10, 2);
        table.timestamp('paid_at').notNullable();
        table
            .uuid('received_by_employee_id')
            .notNullable()
            .references('employees.id')
            .onDelete('RESTRICT');
        table.timestamp('canceled_at');
        table
            .uuid('canceled_by_employee_id')
            .references('employees.id')
            .onDelete('RESTRICT');
        table.timestamps(true, true);
        table.index('bill_id');
        table.index(['establishment_id', 'paid_at']);
        table.check(
            "method IN ('CASH', 'PIX', 'CARD')",
            [],
            'payments_method_check',
        );
        table.check('amount > 0', [], 'payments_amount_check');
        table.check('service_fee >= 0', [], 'payments_service_fee_check');
        table.check(
            "method = 'CASH' OR (amount_received IS NULL AND change_amount IS NULL)",
            [],
            'payments_cash_fields_check',
        );
    });

    await knex.raw(`
        CREATE TRIGGER set_payments_updated_at
        BEFORE UPDATE ON payments
        FOR EACH ROW EXECUTE FUNCTION set_updated_at()
    `);
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable('payments');
}
