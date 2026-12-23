export const PAYMENT_METHODS = ['CASH', 'PIX', 'CARD'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface IPaymentProps {
    id: string;
    establishmentId: string;
    billId: string;
    method: PaymentMethod;
    amountCents: number;
    serviceFeeCents: number;
    amountReceivedCents: number | null;
    changeAmountCents: number | null;
    paidAt: Date;
    receivedByEmployeeId: string;
    canceledAt?: Date | null;
    canceledByEmployeeId?: string | null;
}

export class Payment {
    readonly id: string;
    readonly establishmentId: string;
    readonly billId: string;
    readonly method: PaymentMethod;
    readonly amountCents: number;
    readonly serviceFeeCents: number;
    readonly amountReceivedCents: number | null;
    readonly changeAmountCents: number | null;
    readonly paidAt: Date;
    readonly receivedByEmployeeId: string;
    canceledAt: Date | null;
    canceledByEmployeeId: string | null;

    constructor(props: IPaymentProps) {
        this.id = props.id;
        this.establishmentId = props.establishmentId;
        this.billId = props.billId;
        this.method = props.method;
        this.amountCents = props.amountCents;
        this.serviceFeeCents = props.serviceFeeCents;
        this.amountReceivedCents = props.amountReceivedCents;
        this.changeAmountCents = props.changeAmountCents;
        this.paidAt = props.paidAt;
        this.receivedByEmployeeId = props.receivedByEmployeeId;
        this.canceledAt = props.canceledAt ?? null;
        this.canceledByEmployeeId = props.canceledByEmployeeId ?? null;
    }

    cancel(employeeId: string, moment: Date): void {
        this.canceledAt = moment;
        this.canceledByEmployeeId = employeeId;
    }
}
