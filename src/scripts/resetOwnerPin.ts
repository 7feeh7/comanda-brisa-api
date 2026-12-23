import { connection } from '@/database/connection';
import { resetOwnerPinUseCase } from '@/useCases/ResetOwnerPin';

async function main(): Promise<void> {
    const [phone, pin] = process.argv.slice(2);

    if (!phone || !pin) {
        throw new Error('Uso: yarn owner:reset-pin <telefone> <novo PIN>');
    }

    await resetOwnerPinUseCase.execute({ phone, pin });
    console.log('PIN do dono redefinido e login desbloqueado.');
}

main()
    .catch((error: unknown) => {
        console.error(error instanceof Error ? error.message : error);
        process.exitCode = 1;
    })
    .finally(() => connection.destroy());
