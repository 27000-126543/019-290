import React from 'react';
import { View, Text } from '@tarojs/components';
import { cn, getPriorityName } from '@/utils';
import { RiskPriority } from '@/types';
import styles from './index.module.scss';

interface PriorityTagProps {
  priority: RiskPriority;
}

const PriorityTag: React.FC<PriorityTagProps> = ({ priority }) => {
  return (
    <View className={cn(styles.tag, styles[priority])}>
      <Text>{getPriorityName(priority)}</Text>
    </View>
  );
};

export default PriorityTag;
