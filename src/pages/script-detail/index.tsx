import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { scriptList } from '@/data/script';
import { ScriptItem } from '@/types';
import { copyToClipboard, showToast, formatDate } from '@/utils';
import EmptyState from '@/components/EmptyState';
import styles from './index.module.scss';

const ScriptDetailPage: React.FC = () => {
  const router = useRouter();
  const [script, setScript] = useState<ScriptItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = router.params.id;
    loadData(id);
  }, [router.params.id]);

  const loadData = async (id?: string) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      
      if (id) {
        const found = scriptList.find(item => item.id === id);
        setScript(found || null);
        console.log('[ScriptDetail] 加载话术详情', { id, found: !!found });
      }
    } catch (error) {
      console.error('[ScriptDetail] 加载数据失败', error);
      showToast('加载失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyQuestion = async () => {
    if (!script) return;
    const success = await copyToClipboard(script.question);
    if (success) {
      showToast('问题已复制', 'success');
    }
  };

  const handleCopyAnswer = async () => {
    if (!script) return;
    const fullText = `客户问：${script.question}\n\n标准回答：${script.answer}`;
    const success = await copyToClipboard(fullText);
    if (success) {
      showToast('话术已复制', 'success');
    }
  };

  if (loading) {
    return (
      <ScrollView className={styles.page} scrollY>
        <View className={styles.contentSection}>
          <View style={{ textAlign: 'center', padding: '80rpx 0' }}>
            <Text style={{ color: '#86909c' }}>加载中...</Text>
          </View>
        </View>
      </ScrollView>
    );
  }

  if (!script) {
    return (
      <ScrollView className={styles.page} scrollY>
        <EmptyState
          icon="📄"
          title="话术不存在"
          desc="该话术可能已被删除或不存在"
        />
      </ScrollView>
    );
  }

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.headerSection}>
        <View className={styles.categoryTag}>
          <Text>{script.categoryName}</Text>
        </View>
        <Text className={styles.question}>{script.question}</Text>
        <View className={styles.metaRow}>
          <View className={styles.metaItem}>
            <Text>📅 更新于 {formatDate(script.updateTime)}</Text>
          </View>
        </View>
        <View className={styles.keywordsRow}>
          {script.keywords.map((keyword, index) => (
            <View key={index} className={styles.keywordTag}>
              <Text>{keyword}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.contentSection}>
        <View className={styles.answerCard}>
          <Text className={styles.answerLabel}>
            <Text className={styles.icon}>✅</Text>
            <Text>标准回答</Text>
          </Text>
          <Text className={styles.answerText}>{script.answer}</Text>
        </View>

        <View className={styles.tipSection}>
          <Text className={styles.tipLabel}>
            <Text className={styles.icon}>💡</Text>
            <Text>沟通技巧</Text>
          </Text>
          <Text className={styles.tipText}>
            建议在与客户沟通时保持耐心，先表示理解和共情，再给出专业解答。遇到无法回答的问题，及时记录并反馈给总部。
          </Text>
        </View>
      </View>

      <View className={styles.bottomBar}>
        <Button className={styles.btnSecondary} onClick={handleCopyQuestion}>
          <Text>复制问题</Text>
        </Button>
        <Button className={styles.btnPrimary} onClick={handleCopyAnswer}>
          <Text>复制完整话术</Text>
        </Button>
      </View>
    </ScrollView>
  );
};

export default ScriptDetailPage;
