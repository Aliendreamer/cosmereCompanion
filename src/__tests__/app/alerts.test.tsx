import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Linking } from 'react-native';

import { messaging } from '@/alerts/messaging';
import { source } from '@/content/source';
import { sampleContent } from '@/content/testing';

jest.mock('@/content/source', () => ({ source: { load: jest.fn(), editions: jest.fn() } }));
const service = jest.mocked(messaging);

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.mocked(source.load).mockResolvedValue({ content: sampleContent, offline: false });
  jest.mocked(source.editions).mockResolvedValue([]);
  service.askPermission.mockReset().mockResolvedValue(true);
  service.follow.mockReset().mockResolvedValue(undefined);
  service.unfollow.mockReset().mockResolvedValue(undefined);
  service.onOpened.mockReset().mockReturnValue(() => {});
  service.onReceived.mockReset().mockReturnValue(() => {});
});

const open = (path: string) => renderRouter('./src/app', { initialUrl: path });
const remindMe = () => screen.findByRole('switch', { name: 'Remind me' });

describe('Choosing alerts', () => {
  test('turns on alerts for one coming book and remembers it', async () => {
    await open('/book/ghostbloods-1');
    expect(await remindMe()).not.toBeChecked();
    expect(service.askPermission).not.toHaveBeenCalled();

    await fireEvent(await remindMe(), 'valueChange', true);

    await waitFor(() => expect(screen.getByRole('switch')).toBeChecked());
    expect(service.follow.mock.calls).toEqual([['book-ghostbloods-1-en']]);
    await screen.unmount();
    await open('/book/ghostbloods-1');
    expect(await remindMe()).toBeChecked();
  });

  test('turns alerts for all books on and off in Settings', async () => {
    await open('/settings');
    const all = () => screen.findByRole('switch', { name: 'Release alerts for all books' });

    await fireEvent(await all(), 'valueChange', true);
    await waitFor(() => expect(screen.getByRole('switch')).toBeChecked());
    await fireEvent(await all(), 'valueChange', false);
    await waitFor(() => expect(screen.getByRole('switch')).not.toBeChecked());

    expect(service.follow.mock.calls).toEqual([['releases-en']]);
    expect(service.unfollow.mock.calls).toEqual([['releases-en']]);
  });

  test('a book that is out has no Remind me', async () => {
    await open('/book/elantris');

    expect(await screen.findByRole('header', { name: 'Elantris' })).toBeOnTheScreen();
    expect(screen.queryByRole('switch')).toBeNull();
  });

  test('stays off and leads to the system settings when notifications are refused', async () => {
    const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
    service.askPermission.mockResolvedValue(false);
    await open('/book/ghostbloods-1');

    await fireEvent(await remindMe(), 'valueChange', true);
    await fireEvent.press(await screen.findByRole('button', { name: 'Open settings' }));

    expect(openSettings).toHaveBeenCalled();
    expect(await remindMe()).not.toBeChecked();
    expect(service.follow).not.toHaveBeenCalled();
  });

  test('stays off and says so when it cannot be set up', async () => {
    service.follow.mockRejectedValue(new Error('no service'));
    await open('/book/ghostbloods-1');

    await fireEvent(await remindMe(), 'valueChange', true);

    expect(await screen.findByText(/could not be changed/)).toBeOnTheScreen();
    expect(await remindMe()).not.toBeChecked();
  });

  test('moves the alerts when the language changes', async () => {
    await open('/settings');
    await fireEvent(await screen.findByRole('switch'), 'valueChange', true);
    await waitFor(() => expect(screen.getByRole('switch')).toBeChecked());

    await fireEvent.press(screen.getByRole('button', { name: 'Български' }));

    await waitFor(() => expect(service.unfollow).toHaveBeenCalledWith('releases-en'));
    expect(service.follow).toHaveBeenLastCalledWith('releases-bg');
  });
});

describe('An alert that arrives', () => {
  test('opens the page of its book', async () => {
    await open('/');
    await screen.findAllByRole('tab');

    await act(async () => service.onOpened.mock.calls[0]?.[0]('ghostbloods-1'));

    expect(await screen.findByRole('header', { name: 'Ghostbloods 1' })).toBeOnTheScreen();
  });

  test('is shown while the app is open, and can be tapped or closed', async () => {
    const alert = {
      bookId: 'ghostbloods-1',
      title: 'Ghostbloods 1',
      body: 'This book is out now.',
    };
    await open('/settings');
    await screen.findByRole('header', { name: 'Settings' });

    await act(async () => service.onReceived.mock.calls[0]?.[0](alert));
    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByText('This book is out now.')).toBeNull();

    await act(async () => service.onReceived.mock.calls[0]?.[0](alert));
    await fireEvent.press(screen.getByText('This book is out now.'));

    expect(screen).toHavePathname('/book/ghostbloods-1');
    expect(screen.queryByText('This book is out now.')).toBeNull();
  });
});
