import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { COOK_EFFORTS, type CookEffort } from '../models';
import { useAppTheme } from '../theme';
import { OptionField } from './option-field';
import { EFFORT_LABELS } from '../utils/labels';

interface EffortFieldProps {
  label: string;
  value: CookEffort;
  onChange: (value: CookEffort) => void;
}

export function EffortField({ label, value, onChange }: EffortFieldProps) {
  const theme = useAppTheme();
  return (
    <View style={{ gap: theme.spacing[1] }}>
      <OptionField label={label} value={value} nullable={false}
        options={COOK_EFFORTS.map((effort) => ({ value: effort, label: EFFORT_LABELS[effort] }))}
        onChange={(next) => next !== null && onChange(next)} />
      <Text variant="bodySmall">
        Low: heat frozen food in the oven. Medium: a little cooking or assembling a burger. High: cooking a curry with plenty of cleanup.
      </Text>
    </View>
  );
}
