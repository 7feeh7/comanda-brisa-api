import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('product_variations', (table) => {
        table.uuid('id').primary();
        table
            .uuid('establishment_id')
            .notNullable()
            .references('establishments.id')
            .onDelete('RESTRICT');
        table
            .uuid('product_id')
            .notNullable()
            .references('products.id')
            .onDelete('RESTRICT');
        table.text('name').notNullable();
        table.decimal('price', 10, 2);
        table.boolean('active').notNullable().defaultTo(true);
        table.timestamps(true, true);
        table.check('price > 0', [], 'product_variations_price_check');
    });

    await knex.raw(`
        CREATE UNIQUE INDEX product_variations_product_id_name_unique
        ON product_variations (product_id, lower(name))
    `);
    await knex.raw(`
        CREATE TRIGGER set_product_variations_updated_at
        BEFORE UPDATE ON product_variations
        FOR EACH ROW EXECUTE FUNCTION set_updated_at()
    `);
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable('product_variations');
}
