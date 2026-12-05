import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import { Button, Card, Chip, IconButton, List, SegmentedButtons } from '../../src/components/rounded-paper';
import { lightTheme } from '../../src/theme';

it('clips pressed states to themed rounded boundaries while preserving handlers and content', async () => {
  const press = jest.fn();
  const view = await render(<PaperProvider theme={lightTheme}>
    <Card testID="round-card" onPress={press}><Card.Content><Button testID="round-button" onPress={press}>Go</Button></Card.Content></Card>
    <Chip testID="round-chip" onPress={press}>Filter</Chip>
    <IconButton testID="round-icon" icon="plus" onPress={press} accessibilityLabel="Add" />
    <List.Item testID="round-row" title="Settings" onPress={press} />
    <SegmentedButtons testID="round-segments" value="one" onValueChange={press} buttons={[{ value: 'one', label: 'One' }, { value: 'two', label: 'Two' }]} />
  </PaperProvider>);
  for (const id of ['round-button', 'round-chip', 'round-icon', 'round-segments']) {
    expect(StyleSheet.flatten(view.getByTestId(id).props.style))
      .toMatchObject({ borderRadius: lightTheme.radii.pill, overflow: 'hidden' });
  }
  expect(StyleSheet.flatten(view.getByTestId('round-row').props.style))
    .toMatchObject({ borderRadius: lightTheme.radii.medium, overflow: 'hidden' });
  expect(StyleSheet.flatten(view.getByTestId('round-card').props.style))
    .toMatchObject({ borderRadius: lightTheme.radii.large, overflow: 'hidden' });
  await fireEvent.press(view.getByTestId('round-button'));
  expect(press).toHaveBeenCalledTimes(1);
});
