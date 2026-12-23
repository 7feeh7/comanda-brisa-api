import { describe, expect, it } from 'vitest';
import type { OrderItemStatus } from '@/entities/OrderItem';
import { calculateOrderStatus, type OrderStatus } from './calculateOrderStatus';

describe('calculateOrderStatus', () => {
    it.each<[OrderItemStatus[], OrderStatus]>([
        [['CANCELED', 'CANCELED'], 'CANCELED'],
        [['DELIVERED', 'DELIVERED'], 'DELIVERED'],
        [['DELIVERED', 'CANCELED'], 'DELIVERED'],
        [['PENDING', 'PENDING'], 'PENDING'],
        [['PENDING', 'CANCELED'], 'PENDING'],
        [['READY', 'READY'], 'READY'],
        [['READY', 'DELIVERED', 'CANCELED'], 'READY'],
        [['PENDING', 'DELIVERED'], 'IN_PROGRESS'],
        [['PENDING', 'READY'], 'IN_PROGRESS'],
        [['PREPARING'], 'IN_PROGRESS'],
    ])('itens %j resultam em %s', (statuses, expected) => {
        expect(calculateOrderStatus(statuses)).toBe(expected);
    });
});
