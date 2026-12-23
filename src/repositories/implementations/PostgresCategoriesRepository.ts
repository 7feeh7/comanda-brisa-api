import { Category } from '@/entities/Category';
import type { ICategoriesRepository } from '../ICategoriesRepository';
import { PostgresRepository } from './PostgresRepository';
import { rejectDuplicate } from './rejectDuplicate';

interface ICategoryRow {
    id: string;
    establishment_id: string;
    name: string;
    sort_order: number;
    active: boolean;
}

const DUPLICATE_NAME = 'Já existe uma categoria com esse nome';

function toCategory(row: ICategoryRow): Category {
    return new Category(
        {
            establishmentId: row.establishment_id,
            name: row.name,
            sortOrder: row.sort_order,
            active: row.active,
        },
        row.id,
    );
}

export class PostgresCategoriesRepository
    extends PostgresRepository
    implements ICategoriesRepository
{
    async findById(
        id: string,
        establishmentId: string,
    ): Promise<Category | null> {
        const row = await this.ofEstablishment(id, establishmentId).first();

        return row ? toCategory(row) : null;
    }

    async findByName(
        name: string,
        establishmentId: string,
    ): Promise<Category | null> {
        const row = await this.categories
            .where({ establishment_id: establishmentId })
            .whereRaw('lower(name) = lower(?)', [name])
            .first();

        return row ? toCategory(row) : null;
    }

    async list(
        establishmentId: string,
        { active }: { active?: boolean } = {},
    ): Promise<Category[]> {
        const query = this.categories.where({
            establishment_id: establishmentId,
        });

        if (active !== undefined) {
            query.where({ active });
        }

        const rows = await query.orderByRaw('sort_order, lower(name)');

        return rows.map(toCategory);
    }

    async nextSortOrder(establishmentId: string): Promise<number> {
        const [row] = await this.connection('categories')
            .where({ establishment_id: establishmentId })
            .max({ last: 'sort_order' });

        return (row?.last ?? -1) + 1;
    }

    async save(category: Category): Promise<void> {
        await rejectDuplicate(
            this.categories.insert({
                id: category.id,
                establishment_id: category.establishmentId,
                name: category.name,
                sort_order: category.sortOrder,
                active: category.active,
            }),
            DUPLICATE_NAME,
        );
    }

    async update(category: Category): Promise<void> {
        await rejectDuplicate(
            this.ofEstablishment(category.id, category.establishmentId).update({
                name: category.name,
                sort_order: category.sortOrder,
            }),
            DUPLICATE_NAME,
        );
    }

    async setActive(
        id: string,
        establishmentId: string,
        active: boolean,
    ): Promise<boolean> {
        const updatedRows = await this.ofEstablishment(
            id,
            establishmentId,
        ).update({ active });

        return updatedRows > 0;
    }

    private get categories() {
        return this.connection<ICategoryRow>('categories');
    }

    private ofEstablishment(id: string, establishmentId: string) {
        return this.categories.where({ id, establishment_id: establishmentId });
    }
}
