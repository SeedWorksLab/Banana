import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Avatar, Card, Text } from './rounded-paper';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { getSeedProfilePicture } from '../sync/profile-picture';
import { useAppTheme } from '../theme';
import { useI18n } from '../i18n';

interface AccountBubbleProps {
  username: string | null;
  email: string | null;
  onPress: () => void;
}

export function AccountBubble({ username, email, onPress }: AccountBubbleProps) {
  const theme = useAppTheme();
  const { t } = useI18n();
  const [picture, setPicture] = useState<{ email: string; uri: string } | null>(null);

  useFocusEffect(useCallback(() => {
    let active = true;
    setPicture(null);
    if (email) {
      void getSeedProfilePicture().then((uri) => {
        if (active && uri) setPicture({ email, uri });
      }).catch(() => {
        // A missing or offline profile picture must never block account settings.
      });
    }
    return () => { active = false; };
  }, [email]));

  return (
    <Card
      mode="contained"
      style={{ borderRadius: theme.radii.large, overflow: 'hidden' }}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('sync.title')}
      testID="settings-account-bubble"
    >
      <Card.Content style={{
        flexDirection: 'row', alignItems: 'center', gap: theme.spacing[4],
        paddingVertical: theme.spacing[5],
      }}>
        {picture?.email === email ? (
          <Avatar.Image
            testID="account-picture"
            size={theme.spacing[10]}
            source={{ uri: picture.uri }}
            onError={() => setPicture(null)}
          />
        ) : (
          <Avatar.Icon
            testID="account-picture-fallback"
            size={theme.spacing[10]}
            icon={({ size, color }) => <MaterialCommunityIcons name="account-outline" size={size} color={color} />}
          />
        )}
        <View style={{ flex: 1, gap: theme.spacing[1] }}>
          <Text variant="titleLarge" numberOfLines={1}>
            {email ? username?.trim() || email : t('sync.title')}
          </Text>
          {email ? <Text variant="bodyMedium" numberOfLines={1}>{email}</Text> : null}
          <Text variant="bodySmall">{t('sync.title')}</Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={theme.spacing[6]} color={theme.text.primary} />
      </Card.Content>
    </Card>
  );
}
