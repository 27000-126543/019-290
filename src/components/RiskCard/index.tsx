import React from 'react';
import { View, Text } from '@tarojs/components';
import { RiskItem } from '@/types';
import { getSourceIcon, getSourceName, formatDate } from '@/utils';
import PriorityTag from '@/components/PriorityTag';
import styles from './index.module.scss';

interface RiskCardProps {
  data: RiskItem;
}

const RiskCard: React.FC<RiskCardProps> = ({ data }) => {
  return (
    <View className={styles.card}>
      <View className={styles.header}>
        <Text className={styles.title}>{data.title}</Text>
        <PriorityTag priority={data.priority} />
      </View>

      <View className={styles.metaRow}>
        <View className={styles.sourceTag}>
          <Text className={styles.icon}>{getSourceIcon(data.source)}</Text>
          <Text>{getSourceName(data.source)}</Text>
        </View>
        <Text className={styles.sourceName}>{data.sourceName}</Text>
        <View className={styles.growthBadge}>
          <Text>↑ {data.growthRate}%</Text>
        </View>
      </View>

      <View className={styles.originalSection}>
        <Text className={styles.originalLabel}>典型原文</Text>
        <Text className={styles.originalText}>"{data.originalText}"</Text>
      </View>

      <View className={styles.suggestedSection}>
        <Text className={styles.suggestedLabel}>
          <Text className={styles.icon}>💡</Text>
          <Text>建议处理建议</Text>
        </Text>
        <Text className={styles.suggestedText}>{data.suggestedAction}</Text>
      </View>

      <View className={styles.footer}>
        <View className={styles.footerLeft}>
          <View className={styles.statItem}>
            <Text className={styles.icon}>👥</Text>
            <Text>{data.mentionCount}人提及</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.icon}>📍</Text>
            <Text>{data.city}</Text>
          </View>
        </View>
        <Text className={styles.time}>{formatDate(data.publishTime)}</Text>
      </View>
    </View>
  );
};

export default RiskCard;
