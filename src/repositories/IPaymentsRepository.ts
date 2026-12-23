import type { Payment } from '@/entities/Payment';
import type { IEmployeeReference } from './references';

export interface IPaymentDetails {
    payment: Payment;
    receivedBy: IEmployeeReference;
    canceledBy: IEmployeeReference | null;
}

export interface IPaymentsRepository {
    findById(id: string, establishmentId: string): Promise<Payment | null>;
    listByBill(
        billId: string,
        establishmentId: string,
    ): Promise<IPaymentDetails[]>;
    save(payment: Payment): Promise<void>;
    saveCancellation(payment: Payment): Promise<void>;
}
