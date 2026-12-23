import type { EmployeeRole } from '@/entities/Employee';
import type { OrderItemStatus } from '@/entities/OrderItem';
import type { Destination } from '@/entities/Product';

export type OrderItemAction = 'start' | 'ready' | 'deliver' | 'cancel';

export type RejectionReason = 'ROLE' | 'DESTINATION' | 'STATUS';

export type OrderItemTargetStatus = Exclude<OrderItemStatus, 'PENDING'>;

export type OrderItemTransition =
    | { kind: 'CHANGE'; from: OrderItemStatus; to: OrderItemTargetStatus }
    | { kind: 'UNCHANGED' }
    | { kind: 'REJECTED'; reason: RejectionReason };

export interface IOrderItemTransitionInput {
    action: OrderItemAction;
    role: EmployeeRole;
    destination: Destination;
    status: OrderItemStatus;
}

interface IFlowRule {
    roles: readonly EmployeeRole[];
    to: OrderItemTargetStatus;
    from: Partial<Record<Destination, OrderItemStatus>>;
}

interface ICancellationRule {
    destinations: readonly Destination[];
    statuses: readonly OrderItemStatus[];
}

const FLOW_RULES: Record<Exclude<OrderItemAction, 'cancel'>, IFlowRule> = {
    start: {
        roles: ['OWNER', 'KITCHEN'],
        to: 'PREPARING',
        from: { COUNTER: 'PENDING', KITCHEN: 'PENDING' },
    },
    ready: {
        roles: ['OWNER', 'KITCHEN'],
        to: 'READY',
        from: { COUNTER: 'PREPARING', KITCHEN: 'PREPARING' },
    },
    deliver: {
        roles: ['OWNER', 'WAITER'],
        to: 'DELIVERED',
        from: { DIRECT: 'PENDING', COUNTER: 'READY', KITCHEN: 'READY' },
    },
};

const CANCELLATION_RULES: Record<EmployeeRole, ICancellationRule> = {
    WAITER: {
        destinations: ['DIRECT', 'COUNTER', 'KITCHEN'],
        statuses: ['PENDING'],
    },
    KITCHEN: {
        destinations: ['COUNTER', 'KITCHEN'],
        statuses: ['PENDING', 'PREPARING'],
    },
    OWNER: {
        destinations: ['DIRECT', 'COUNTER', 'KITCHEN'],
        statuses: ['PENDING', 'PREPARING', 'READY', 'DELIVERED'],
    },
};

function reject(reason: RejectionReason): OrderItemTransition {
    return { kind: 'REJECTED', reason };
}

function resolveCancellation({
    role,
    destination,
    status,
}: IOrderItemTransitionInput): OrderItemTransition {
    const rule = CANCELLATION_RULES[role];

    if (!rule.destinations.includes(destination)) {
        return reject('ROLE');
    }

    if (status === 'CANCELED') {
        return { kind: 'UNCHANGED' };
    }

    return rule.statuses.includes(status)
        ? { kind: 'CHANGE', from: status, to: 'CANCELED' }
        : reject('ROLE');
}

function resolveFlow(
    rule: IFlowRule,
    { role, destination, status }: IOrderItemTransitionInput,
): OrderItemTransition {
    if (!rule.roles.includes(role)) {
        return reject('ROLE');
    }

    const from = rule.from[destination];

    if (!from) {
        return reject('DESTINATION');
    }

    if (status === rule.to) {
        return { kind: 'UNCHANGED' };
    }

    return status === from
        ? { kind: 'CHANGE', from, to: rule.to }
        : reject('STATUS');
}

export function resolveOrderItemTransition(
    input: IOrderItemTransitionInput,
): OrderItemTransition {
    return input.action === 'cancel'
        ? resolveCancellation(input)
        : resolveFlow(FLOW_RULES[input.action], input);
}
