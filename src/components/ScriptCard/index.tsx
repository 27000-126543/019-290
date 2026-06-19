import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { ScriptItem } from '@/types';
import { copyToClipboard, showToast, formatDate } from '@/utils';
import styles from './index.module.scss';

interface ScriptCardProps {
  data: ScriptItem;
  onViewDetail?: (id: string) => void;
}

const ScriptCard: React.FC<ScriptCardProps> = ({ data, onViewDetail }) => {
  const handleCopy = async (e: any) => {
    e.stopPropagation();
    const fullText = `客户问：${data.question}\n\n标准回答：${data.answer}`;
    const success = await copyToClipboard(fullText);
    if (success) {
      showToast('已复制到剪贴板', 'success');
    }
  };

  const handleCardClick = () => {
    if (onViewDetail) {
      onViewDetail(data.id);
    }
  };

  return (
    <View className={styles.card} onClick={handleCardClick}>
      <View className={styles.header}>
        <Text className={styles.question}>{data.question}</Text>
        <View className={styles.categoryTag}>
          <Text>{data.categoryName}</Text>
        </View>
      </View>

      <View className={styles.answerSection}>
        <Text className={styles.answerLabel}>标准回答</Text>
        <Text className={styles.answerText}>{data.answer}</Text>
      </View>

      <View className={styles.keywordsRow}>
        {data.keywords.slice(0, 4).map((keyword, index) => (
          <View key={index} className={styles.keywordTag}>
            <Text>{keyword}</Text>
          </View>
        ))}
      </View>

      <View className={styles.footer}>
        <Text className={styles.footerLeft}>更新于 {formatDate(data.updateTime)}</Text>
        <Button className={styles.copyBtn} onClick={handleCopy}>
          <Text>复制话术</Text>
        </Button>
      </View>
    </View>
  );
};

export default ScriptCard;
