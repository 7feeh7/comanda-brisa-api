import type { Establishment } from '@/entities/Establishment';

export interface IEstablishmentsRepository {
    findById(id: string): Promise<Establishment | null>;
    update(establishment: Establishment): Promise<void>;
    lock(id: string): Promise<void>;
}
