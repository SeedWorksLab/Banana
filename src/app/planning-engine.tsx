import React from 'react';
import { View } from 'react-native';
import { Card, Switch, Text } from '../components/rounded-paper';
import { ScreenFade } from '../components/screen-fade';
import { KeyboardAwareScrollView } from '../components/keyboard-aware-scroll-view';
import { EffortField } from '../components/effort-field';
import { useAppData } from '../data/DataProvider';
import { useAppTheme } from '../theme';
import { MEAL_TYPES } from '../models';
import { MEAL_TYPE_LABELS } from '../utils/labels';

const MEAL_KEYS = {
  breakfast: 'planBreakfast', lunch: 'planLunch', dinner: 'planDinner', snack: 'planSnack',
} as const;

export default function PlanningEngineScreen() {
  const theme = useAppTheme();
  const { settings, saveSettings } = useAppData();
  return (
    <ScreenFade>
      <KeyboardAwareScrollView contentContainerStyle={{ padding: theme.spacing[4], gap: theme.spacing[3] }}>
        <Card>
          <Card.Content style={{ gap: theme.spacing[3] }}>
            <Text variant="titleMedium">Meals to plan</Text>
            <Text variant="bodyMedium">
              Choose which meals Banana plans each day by default. You can enable snacks every day or leave breakfast unplanned.
              Individual meal settings take priority. Existing meals, pinned choices and cooked meals are not changed here.
            </Text>
            {MEAL_TYPES.map((mealType) => (
              <View key={mealType} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing[3] }}>
                <Text variant="bodyLarge">{MEAL_TYPE_LABELS[mealType]}</Text>
                <Switch value={settings[MEAL_KEYS[mealType]]}
                  onValueChange={(enabled) => void saveSettings({ [MEAL_KEYS[mealType]]: enabled })}
                  accessibilityRole="switch" accessibilityLabel={`Plan ${mealType} by default`}
                  accessibilityState={{ checked: settings[MEAL_KEYS[mealType]] }}
                  testID={`planning-default-${mealType}`} />
              </View>
            ))}
          </Card.Content>
        </Card>
        <Card>
          <Card.Content style={{ gap: theme.spacing[3] }}>
            <Text variant="titleMedium">Default cooking effort</Text>
            <EffortField label="Weeknight cooking effort" value={settings.defaultWeeknightEffort}
              onChange={(effort) => void saveSettings({ defaultWeeknightEffort: effort })} />
            <EffortField label="Weekend cooking effort" value={settings.defaultWeekendEffort}
              onChange={(effort) => void saveSettings({ defaultWeekendEffort: effort })} />
          </Card.Content>
        </Card>
      </KeyboardAwareScrollView>
    </ScreenFade>
  );
}
