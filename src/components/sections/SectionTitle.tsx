import React from 'react';
import { StyleSheet } from 'react-native';

import { Text } from '../ui/Text';

/** Shared band heading, so every section titles itself the same way. */
export function SectionTitle({ title }: { title?: string }): React.ReactElement | null {
  if (!title) {
    return null;
  }
  return (
    <Text variant="title" weight="bold" style={styles.title}>
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: 14 },
});
