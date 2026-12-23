export interface IHashProvider {
    /** Hash válido que não corresponde a nenhum funcionário, com o mesmo custo dos demais. */
    readonly placeholderHash: string;
    hash(plainText: string): Promise<string>;
    compare(plainText: string, hash: string): Promise<boolean>;
}
