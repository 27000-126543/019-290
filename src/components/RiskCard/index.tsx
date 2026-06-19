import React from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { RiskItem, RiskFollowRecord } from '@/types';
import { getSourceIcon, getSourceName, formatDate } from '@/utils';
import { getStatusInfo } from '@/utils/riskStore';
import PriorityTag from '@/components/PriorityTag';
import styles from './index.module.scss';

interface RiskCardProps {
  data: RiskItem;
  followRecord?: RiskFollowRecord | null;
}

const RiskCard: React.FC<RiskCardProps> = ({ data, followRecord }) => {
  const status = followRecord?.status || 'pending';
  const statusInfo = getStatusInfo(status);

  const handleClick = () => {
    Taro.navigateTo({ url: `/pages/risk-detail/index?id=${data.id}` });
  };

  return (
    <View className={styles.card} onClick={handleClick}>
      <View className={styles.header}>
        <Text className={styles.title}>{data.title}</Text>
        <View style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {followRecord && (
            <View 
              className={styles.statusTag}
              style={{ background: statusInfo.bgColor, color: statusInfo.color }}
            >
              <Text className={styles.icon}>{statusInfo.icon}</Text>
              <Text>{followRecord.statusName}</Text>
            </View>
          )}
          <PriorityTag priority={data.priority} />
        </View>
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
          <View className={styles.statItem}>
            <Text className={styles.icon}>🚗</Text>
            <Text>{data.carModel}</Text>
          </View>
        </View>
        <Text className={styles.time}>{formatDate(data.publishTime)}</Text>
      </View>
    </View>
  );
};

export default RiskCard;
