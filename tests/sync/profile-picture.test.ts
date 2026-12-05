import { getSeedProfilePicture } from '../../src/sync/profile-picture';

const mockRpc = jest.fn();
const mockSchema = jest.fn(() => ({ rpc: mockRpc }));
jest.mock('../../src/sync/supabase', () => ({
  getClient: () => ({ schema: mockSchema }),
}));

beforeEach(() => jest.clearAllMocks());

it('loads the same bounded PNG profile picture as Coconut', async () => {
  mockRpc.mockResolvedValue({ data: 'data:image/png;base64,aGVsbG8=', error: null });
  expect(await getSeedProfilePicture()).toBe('data:image/png;base64,aGVsbG8=');
  expect(mockSchema).toHaveBeenCalledWith('public');
  expect(mockRpc).toHaveBeenCalledWith('seed_get_profile_picture');
});

it.each([null, 12, 'https://example.test/avatar.png', 'data:image/svg+xml;base64,aGVsbG8=',
  `data:image/png;base64,${'A'.repeat(349550)}`])('rejects invalid or oversized profile data', async (data) => {
  mockRpc.mockResolvedValue({ data, error: null });
  expect(await getSeedProfilePicture()).toBeNull();
});

it('reports transport failures for the UI to handle without losing account access', async () => {
  const error = new Error('Offline');
  mockRpc.mockResolvedValue({ data: null, error });
  await expect(getSeedProfilePicture()).rejects.toThrow('Offline');
});
