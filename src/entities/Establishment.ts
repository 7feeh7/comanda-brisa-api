import { randomUUID } from 'node:crypto';

export interface IEstablishmentProps {
    name: string;
    city: string | null;
    serviceFeeBasisPoints: number;
    active: boolean;
}

export class Establishment {
    readonly id: string;
    name: string;
    city: string | null;
    serviceFeeBasisPoints: number;
    active: boolean;

    constructor(props: IEstablishmentProps, id: string = randomUUID()) {
        this.id = id;
        this.name = props.name;
        this.city = props.city;
        this.serviceFeeBasisPoints = props.serviceFeeBasisPoints;
        this.active = props.active;
    }
}
