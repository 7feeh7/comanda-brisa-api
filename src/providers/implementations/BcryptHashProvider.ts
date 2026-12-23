import bcrypt from 'bcrypt';
import type { IHashProvider } from '../IHashProvider';

const COST = 10;

export class BcryptHashProvider implements IHashProvider {
    readonly placeholderHash =
        '$2b$10$b4JEhDCrvLUcm4JFdshdsu6pyq/BpVSwwkFH.chXwCbdpYpvYyEmm';

    hash(plainText: string): Promise<string> {
        return bcrypt.hash(plainText, COST);
    }

    compare(plainText: string, hash: string): Promise<boolean> {
        return bcrypt.compare(plainText, hash);
    }
}
