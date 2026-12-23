import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('products', (table) => {
        table.uuid('id').primary();
        table
            .uuid('establishment_id')
            .notNullable()
            .references('establishments.id')
            .onDelete('RESTRICT');
        table
            .uuid('category_id')
            .notNullable()
            .references('categories.id')
            .onDelete('RESTRICT');
        table.text('name').notNullable();
        table.text('description');
        table.text('destination').notNullable();
        table.text('image_url');
        table.boolean('available').notNullable().defaultTo(true);
        table.boolean('active').notNullable().defaultTo(true);
        table.timestamps(true, true);
        table.index(['establishment_id', 'category_id']);
        table.check(
            "destination IN ('DIRECT', 'COUNTER', 'KITCHEN')",
            [],
            'products_destination_check',
        );
    });

    await knex.raw(`
        CREATE TRIGGER set_products_updated_at
        BEFORE UPDATE ON products
        FOR EACH ROW EXECUTE FUNCTION set_updated_at()
    `);
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable('products');
}
