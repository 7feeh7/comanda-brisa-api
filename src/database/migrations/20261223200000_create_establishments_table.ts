import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('establishments', (table) => {
        table.uuid('id').primary();
        table.text('name').notNullable();
        table.text('city');
        table
            .decimal('service_fee_percent', 5, 2)
            .notNullable()
            .defaultTo('10.00');
        table.boolean('active').notNullable().defaultTo(true);
        table.timestamps(true, true);
        table.check(
            'service_fee_percent BETWEEN 0 AND 100',
            [],
            'establishments_service_fee_percent_check',
        );
    });

    await knex.raw(`
        CREATE TRIGGER set_establishments_updated_at
        BEFORE UPDATE ON establishments
        FOR EACH ROW EXECUTE FUNCTION set_updated_at()
    `);
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable('establishments');
}
