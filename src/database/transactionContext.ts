import { AsyncLocalStorage } from 'node:async_hooks';
import type { Knex } from 'knex';

export const transactionContext = new AsyncLocalStorage<Knex.Transaction>();
