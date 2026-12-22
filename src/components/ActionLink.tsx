import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme';

import { Icon, type IconName } from './Icon';

type Props = {
  href: Href;
  icon: IconName;
  title: string;
};

export function ActionLink({ href, icon, title }: Props) {
  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={title} style={styles.action}>
        <Icon name={icon} color={colors.primary} />
        <Text style={styles.title}>{title}</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  action: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  title: { color: colors.primary, fontSize: 14, fontWeight: '600', textAlign: 'center' },
});
