import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import { AccountBubble } from '../../src/components/account-bubble';
import { lightTheme } from '../../src/theme';

const mockPicture = jest.fn<Promise<string | null>, []>();
jest.mock('../../src/sync/profile-picture', () => ({
  getSeedProfilePicture: () => mockPicture(),
}));
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => void) => {
    const { useEffect } = jest.requireActual<typeof import('react')>('react');
    useEffect(effect, [effect]);
  },
}));

const theme = { ...lightTheme, animation: { scale: 0 } };
beforeEach(() => {
  jest.clearAllMocks();
  mockPicture.mockResolvedValue(null);
});

it('shows the username, email and picture and keeps account navigation working', async () => {
  mockPicture.mockResolvedValue('data:image/png;base64,aGVsbG8=');
  const press = jest.fn();
  await render(<PaperProvider theme={theme}>
    <AccountBubble username="Banana user" email="user@example.test" onPress={press} />
  </PaperProvider>);
  expect(screen.getByText('Banana user')).toBeTruthy();
  expect(screen.getByText('user@example.test')).toBeTruthy();
  expect(await screen.findByTestId('account-picture')).toBeTruthy();
  await fireEvent.press(screen.getByTestId('settings-account-bubble'));
  expect(press).toHaveBeenCalledTimes(1);
  await fireEvent(screen.getByTestId('account-picture'), 'error');
  expect(screen.getByTestId('account-picture-fallback')).toBeTruthy();
});

it('falls back to the email and default avatar when offline', async () => {
  mockPicture.mockRejectedValue(new Error('Offline'));
  await render(<PaperProvider theme={theme}>
    <AccountBubble username=" " email="user@example.test" onPress={jest.fn()} />
  </PaperProvider>);
  expect(screen.getAllByText('user@example.test')).toHaveLength(2);
  expect(screen.getByTestId('account-picture-fallback')).toBeTruthy();
});

it('does not fetch a picture without an account and clears it on account changes', async () => {
  mockPicture.mockResolvedValue('data:image/png;base64,aGVsbG8=');
  const view = await render(<PaperProvider theme={theme}>
    <AccountBubble username={null} email={null} onPress={jest.fn()} />
  </PaperProvider>);
  expect(mockPicture).not.toHaveBeenCalled();
  await view.rerender(<PaperProvider theme={theme}>
    <AccountBubble username={null} email="user@example.test" onPress={jest.fn()} />
  </PaperProvider>);
  expect(await screen.findByTestId('account-picture')).toBeTruthy();
  await view.rerender(<PaperProvider theme={theme}>
    <AccountBubble username={null} email={null} onPress={jest.fn()} />
  </PaperProvider>);
  expect(screen.queryByTestId('account-picture')).toBeNull();
});
