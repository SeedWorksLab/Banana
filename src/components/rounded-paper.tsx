import React from 'react';
import { View } from 'react-native';
import {
  Button as PaperButton,
  Card as PaperCard,
  Chip as PaperChip,
  IconButton as PaperIconButton,
  List as PaperList,
  SegmentedButtons as PaperSegmentedButtons,
} from 'react-native-paper';
import { useAppTheme } from '../theme';

export * from 'react-native-paper';

function RoundedCard({ style, contentStyle, ...props }: React.ComponentProps<typeof PaperCard>) {
  const theme = useAppTheme();
  return <PaperCard {...props} style={[{ borderRadius: theme.radii.large }, style]}
    contentStyle={[{ borderRadius: theme.radii.large, overflow: 'hidden' }, contentStyle]} />;
}

export const Card = Object.assign(RoundedCard, {
  Content: PaperCard.Content, Title: PaperCard.Title, Actions: PaperCard.Actions, Cover: PaperCard.Cover,
});

export function Button({ style, ...props }: React.ComponentProps<typeof PaperButton>) {
  const theme = useAppTheme();
  return <PaperButton {...props} style={[{ borderRadius: theme.radii.pill }, style]} />;
}

export function IconButton({ style, contentStyle, ...props }: React.ComponentProps<typeof PaperIconButton>) {
  const theme = useAppTheme();
  return <PaperIconButton {...props} borderless={false}
    style={[{ borderRadius: theme.radii.pill }, style]}
    contentStyle={[{ borderRadius: theme.radii.pill, overflow: 'hidden' }, contentStyle]} />;
}

export function Chip({ style, ...props }: React.ComponentProps<typeof PaperChip>) {
  const theme = useAppTheme();
  return <PaperChip {...props} style={[{ borderRadius: theme.radii.pill }, style]} />;
}

export function SegmentedButtons({ style, testID, ...props }: React.ComponentProps<typeof PaperSegmentedButtons> & { testID?: string }) {
  const theme = useAppTheme();
  return <View testID={testID} style={[{ borderRadius: theme.radii.pill, overflow: 'hidden' }, style]}>
    <PaperSegmentedButtons {...props} />
  </View>;
}

function RoundedListItem({ style, ...props }: React.ComponentProps<typeof PaperList.Item>) {
  const theme = useAppTheme();
  return <PaperList.Item {...props} style={[{ borderRadius: theme.radii.medium, overflow: 'hidden' }, style]} />;
}

export const List = { ...PaperList, Item: RoundedListItem };
