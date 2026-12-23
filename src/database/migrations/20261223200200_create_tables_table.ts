import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('tables', (table) => {
        table.uuid('id').primary();
        table
            .uuid('establishment_id')
            .notNullable()
            .references('establishments.id')
            .onDelete('RESTRICT');
        table.text('identifier').notNullable();
        table.boolean('active').notNullable().defaultTo(true);
        table.timestamps(true, true);
    });

    await knex.raw(`
        CREATE UNIQUE INDEX tables_establishment_id_identifier_unique
        ON tables (establishment_id, lower(identifier))
    `);
    await knex.raw(`
        CREATE TRIGGER set_tables_updated_at
        BEFORE UPDATE ON tables
        FOR EACH ROW EXECUTE FUNCTION set_updated_at()
    `);
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable('tables');
}
