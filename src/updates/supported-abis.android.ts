import { requireOptionalNativeModule } from 'expo';

export function getSupportedAbis(): readonly string[] {
  return requireOptionalNativeModule<{ supportedAbis?: string[] }>('BananaUpdate')?.supportedAbis ?? [];
}
