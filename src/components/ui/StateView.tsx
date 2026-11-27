/**
 * Empty and error states, designed rather than bolted on: a soft icon badge,
 * a clear headline, a calm line of body text, and (for errors) a retry action.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';

import { Button } from './Button';
import { Icon } from './Icon';
import { Text } from './Text';

interface BaseProps {
  icon: string;
  title: string;
  body?: string;
}

function StateShell({
  icon,
  title,
  body,
  tint,
  children,
}: BaseProps & { tint: string; children?: React.ReactNode }): React.ReactElement {
  const theme = useTheme();
  return (
    <View style={styles.container} accessibilityRole="summary">
      <View
        style={[
          styles.badge,
          { backgroundColor: tint, borderRadius: theme.radius.pill },
        ]}
      >
        <Icon name={icon} size={34} color={theme.colors.onPrimary} />
      </View>
      <Text variant="title" weight="semibold" style={styles.title}>
        {title}
      </Text>
      {body ? (
        <Text variant="body" tone="secondary" style={styles.body}>
          {body}
        </Text>
      ) : null}
      {children ? <View style={styles.action}>{children}</View> : null}
    </View>
  );
}

export function EmptyState({ icon, title, body }: BaseProps): React.ReactElement {
  const theme = useTheme();
  return <StateShell icon={icon} title={title} body={body} tint={theme.colors.secondary} />;
}

export function ErrorState({
  icon = 'close',
  title,
  body,
  retryLabel,
  onRetry,
}: Partial<BaseProps> & {
  title: string;
  retryLabel: string;
  onRetry: () => void;
}): React.ReactElement {
  const theme = useTheme();
  return (
    <StateShell icon={icon} title={title} body={body} tint={theme.colors.accent}>
      <Button label={retryLabel} icon="chevron" onPress={onRetry} fullWidth={false} />
    </StateShell>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  badge: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: { textAlign: 'center' },
  body: { textAlign: 'center', maxWidth: 300 },
  action: { marginTop: 12 },
});
