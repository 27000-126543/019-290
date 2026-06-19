import React from 'react';
import { View, Text } from '@tarojs/components';
import { FeedbackItem } from '@/types';
import { formatDate, cn } from '@/utils';
import styles from './index.module.scss';

interface FeedbackCardProps {
  data: FeedbackItem;
}

const typeIconMap: Record<string, string> = {
  high_frequency: '📊',
  unresolved: '🔴',
  customer_sentiment: '😊'
};

const sentimentIconMap: Record<string, string> = {
  very_angry: '😡',
  angry: '😤',
  neutral: '😐',
  satisfied: '😊',
  very_satisfied: '😄'
};

const sentimentColorMap: Record<string, string> = {
  very_angry: '#f53f3f',
  angry: '#ff7d00',
  neutral: '#86909c',
  satisfied: '#00b42a',
  very_satisfied: '#165dff'
};

const FeedbackCard: React.FC<FeedbackCardProps> = ({ data }) => {
  return (
    <View className={styles.card}>
      <View className={styles.header}>
        <Text className={styles.title}>{data.title}</Text>
        <View className={styles.typeTag}>
          <Text className={styles.icon}>{typeIconMap[data.type] || '📌'}</Text>
          <Text>{data.typeName}</Text>
        </View>
      </View>

      <View className={styles.metaRow}>
        {data.customerCount && (
          <View className={styles.metaItem}>
            <Text className={styles.icon}>👥</Text>
            <Text>涉及 {data.customerCount} 位客户</Text>
          </View>
        )}
        {data.sentiment && data.sentimentName && (
          <View 
            className={styles.sentimentTag}
            style={{ background: `${sentimentColorMap[data.sentiment]}15`, color: sentimentColorMap[data.sentiment] }}
          >
            <Text className={styles.icon}>{sentimentIconMap[data.sentiment]}</Text>
            <Text>{data.sentimentName}</Text>
          </View>
        )}
        <View className={styles.metaItem}>
          <Text className={styles.icon}>📍</Text>
          <Text>{data.city}</Text>
        </View>
      </View>

      <View className={styles.description}>
        <Text>{data.description}</Text>
      </View>

      <View className={styles.footer}>
        <Text className={styles.time}>{formatDate(data.submitTime)}</Text>
        <View className={cn(styles.statusTag, styles[data.status])}>
          <Text>{data.statusName}</Text>
        </View>
      </View>
    </View>
  );
};

export default FeedbackCard;
