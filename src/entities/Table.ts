import { randomUUID } from 'node:crypto';

export interface ITableProps {
    establishmentId: string;
    identifier: string;
    active?: boolean;
}

export class Table {
    readonly id: string;
    readonly establishmentId: string;
    identifier: string;
    active: boolean;

    constructor(props: ITableProps, id: string = randomUUID()) {
        this.id = id;
        this.establishmentId = props.establishmentId;
        this.identifier = props.identifier;
        this.active = props.active ?? true;
    }
}
