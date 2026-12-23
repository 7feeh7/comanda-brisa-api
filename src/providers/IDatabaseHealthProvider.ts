export interface IDatabaseHealthProvider {
    ensureAvailable(): Promise<void>;
}
