import { labelColors } from './label';

jest.unmock('@/theme/label');
jest.mock('expo-constants', () => ({
  expoConfig: { extra: { colors: { main: '#224488' } } },
}));

test('takes the colours from the config the app was built with', () => {
  expect(labelColors).toEqual({ main: '#224488' });
});
