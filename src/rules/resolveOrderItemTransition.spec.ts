import { describe, expect, it } from 'vitest';
import { EMPLOYEE_ROLES, type EmployeeRole } from '@/entities/Employee';
import {
    ORDER_ITEM_STATUSES,
    type OrderItemStatus,
} from '@/entities/OrderItem';
import { DESTINATIONS, type Destination } from '@/entities/Product';
import {
    type OrderItemAction,
    resolveOrderItemTransition,
} from './resolveOrderItemTransition';

type FlowAction = Exclude<OrderItemAction, 'cancel'>;

const ALLOWED_CANCELLATIONS: Record<EmployeeRole, string[]> = {
    WAITER: ['DIRECT:PENDING', 'COUNTER:PENDING', 'KITCHEN:PENDING'],
    KITCHEN: [
        'COUNTER:PENDING',
        'COUNTER:PREPARING',
        'KITCHEN:PENDING',
        'KITCHEN:PREPARING',
    ],
    OWNER: DESTINATIONS.flatMap((destination) =>
        ['PENDING', 'PREPARING', 'READY', 'DELIVERED'].map(
            (status) => `${destination}:${status}`,
        ),
    ),
};

describe('resolveOrderItemTransition', () => {
    it.each<[FlowAction, Destination, OrderItemStatus, OrderItemStatus]>([
        ['start', 'COUNTER', 'PENDING', 'PREPARING'],
        ['start', 'KITCHEN', 'PENDING', 'PREPARING'],
        ['ready', 'COUNTER', 'PREPARING', 'READY'],
        ['ready', 'KITCHEN', 'PREPARING', 'READY'],
        ['deliver', 'COUNTER', 'READY', 'DELIVERED'],
        ['deliver', 'KITCHEN', 'READY', 'DELIVERED'],
        ['deliver', 'DIRECT', 'PENDING', 'DELIVERED'],
    ])(
        '%s em item %s muda de %s para %s e não altera quem já está no destino',
        (action, destination, from, to) => {
            const input = { action, destination, role: 'OWNER' } as const;

            for (const status of ORDER_ITEM_STATUSES) {
                const transition = resolveOrderItemTransition({
                    ...input,
                    status,
                });

                if (status === from) {
                    expect(transition).toEqual({ kind: 'CHANGE', from, to });
                } else if (status === to) {
                    expect(transition).toEqual({ kind: 'UNCHANGED' });
                } else {
                    expect(transition).toEqual({
                        kind: 'REJECTED',
                        reason: 'STATUS',
                    });
                }
            }
        },
    );

    it.each<FlowAction>(['start', 'ready'])(
        'recusa %s em item DIRECT por causa do destino',
        (action) => {
            expect(
                resolveOrderItemTransition({
                    action,
                    role: 'KITCHEN',
                    destination: 'DIRECT',
                    status: 'PENDING',
                }),
            ).toEqual({ kind: 'REJECTED', reason: 'DESTINATION' });
        },
    );

    it.each<[FlowAction, EmployeeRole]>([
        ['start', 'WAITER'],
        ['ready', 'WAITER'],
        ['deliver', 'KITCHEN'],
    ])('recusa %s para o perfil %s', (action, role) => {
        expect(
            resolveOrderItemTransition({
                action,
                role,
                destination: 'KITCHEN',
                status: 'PENDING',
            }),
        ).toEqual({ kind: 'REJECTED', reason: 'ROLE' });
    });

    it.each(EMPLOYEE_ROLES)(
        'respeita o limite de cancelamento do perfil %s em todos os destinos e status',
        (role) => {
            const allowed = DESTINATIONS.flatMap((destination) =>
                ORDER_ITEM_STATUSES.filter(
                    (status) =>
                        resolveOrderItemTransition({
                            action: 'cancel',
                            role,
                            destination,
                            status,
                        }).kind === 'CHANGE',
                ).map((status) => `${destination}:${status}`),
            );

            expect(allowed.sort()).toEqual(ALLOWED_CANCELLATIONS[role].sort());
        },
    );

    it('não altera item já cancelado e recusa por perfil o que passa do limite', () => {
        const input = {
            action: 'cancel',
            role: 'WAITER',
            destination: 'KITCHEN',
        } as const;

        expect(
            resolveOrderItemTransition({ ...input, status: 'CANCELED' }),
        ).toEqual({ kind: 'UNCHANGED' });
        expect(
            resolveOrderItemTransition({ ...input, status: 'PREPARING' }),
        ).toEqual({ kind: 'REJECTED', reason: 'ROLE' });
    });
});
