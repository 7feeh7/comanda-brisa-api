import type { Category } from '@/entities/Category';

export interface ICategoriesRepository {
    findById(id: string, establishmentId: string): Promise<Category | null>;
    findByName(name: string, establishmentId: string): Promise<Category | null>;
    list(
        establishmentId: string,
        filter?: { active?: boolean },
    ): Promise<Category[]>;
    nextSortOrder(establishmentId: string): Promise<number>;
    save(category: Category): Promise<void>;
    update(category: Category): Promise<void>;
    /** Devolve `false` quando a categoria não existe no estabelecimento. */
    setActive(
        id: string,
        establishmentId: string,
        active: boolean,
    ): Promise<boolean>;
}
