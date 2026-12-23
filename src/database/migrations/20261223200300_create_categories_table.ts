import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('categories', (table) => {
        table.uuid('id').primary();
        table
            .uuid('establishment_id')
            .notNullable()
            .references('establishments.id')
            .onDelete('RESTRICT');
        table.text('name').notNullable();
        table.integer('sort_order').notNullable().defaultTo(0);
        table.boolean('active').notNullable().defaultTo(true);
        table.timestamps(true, true);
    });

    await knex.raw(`
        CREATE UNIQUE INDEX categories_establishment_id_name_unique
        ON categories (establishment_id, lower(name))
    `);
    await knex.raw(`
        CREATE TRIGGER set_categories_updated_at
        BEFORE UPDATE ON categories
        FOR EACH ROW EXECUTE FUNCTION set_updated_at()
    `);
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable('categories');
}
