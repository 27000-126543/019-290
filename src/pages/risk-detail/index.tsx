import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro, { useRouter, useDidShow } from '@tarojs/taro';
import { riskList } from '@/data/risk';
import { scriptList } from '@/data/script';
import { RiskItem, ScriptItem, RiskFollowStatus, RiskFollowRecord } from '@/types';
import { cn, showToast, copyToClipboard, getSourceIcon, getSourceName, formatDate } from '@/utils';
import { 
  followStatusList, 
  getFollowStatus, 
  setFollowStatus, 
  getStatusInfo 
} from '@/utils/riskStore';
import EmptyState from '@/components/EmptyState';
import PriorityTag from '@/components/PriorityTag';
import styles from './index.module.scss';

const RiskDetailPage: React.FC = () => {
  const router = useRouter();
  const [risk, setRisk] = useState<RiskItem | null>(null);
  const [followRecord, setFollowRecord] = useState<RiskFollowRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [router.params.id]);

  useDidShow(() => {
    if (router.params.id) {
      const record = getFollowStatus(router.params.id);
      setFollowRecord(record);
    }
  });

  const loadData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      const id = router.params.id;
      if (id) {
        const found = riskList.find(item => item.id === id);
        setRisk(found || null);
        const record = getFollowStatus(id);
        setFollowRecord(record);
        console.log('[RiskDetail] 加载风险详情', { id, found: !!found });
      }
    } catch (error) {
      console.error('[RiskDetail] 加载数据失败', error);
      showToast('加载失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const relatedScripts = useMemo((): ScriptItem[] => {
    if (!risk) return [];
    
    const keywordMap: Record<string, string[]> = {
      '免费': ['compensation'],
      '费用': ['compensation'],
      '补偿': ['compensation'],
      '安全': ['safety_concern'],
      '隐患': ['safety_concern'],
      '性能': ['safety_concern'],
      '零件': ['parts_shortage'],
      '原厂': ['parts_shortage'],
      '质量': ['parts_shortage'],
      '到货': ['parts_shortage'],
      '缺货': ['parts_shortage'],
      '预约': ['appointment'],
      '排队': ['appointment'],
      '等待': ['appointment'],
      '时间': ['appointment'],
      '多久': ['appointment'],
    };

    const matchedCategories = new Set<string>();
    
    Object.keys(keywordMap).forEach(keyword => {
      if (risk.title.includes(keyword) || risk.originalText.includes(keyword) || risk.suggestedAction.includes(keyword)) {
        keywordMap[keyword].forEach(cat => matchedCategories.add(cat));
      }
    });

    let scripts: ScriptItem[] = [];
    
    if (matchedCategories.size > 0) {
      scripts = scriptList.filter(item => matchedCategories.has(item.category));
    }
    
    if (scripts.length === 0) {
      scripts = scriptList.slice(0, 3);
    }

    console.log('[RiskDetail] 匹配推荐话术', { 
      riskTitle: risk.title, 
      matchedCategories: Array.from(matchedCategories),
      count: scripts.length 
    });

    return scripts;
  }, [risk]);

  const handleStatusChange = (status: RiskFollowStatus) => {
    if (!risk) return;
    const record = setFollowStatus(risk.id, status);
    setFollowRecord(record);
    showToast(`已更新为"${record.statusName}"`, 'success');
  };

  const handleCopyScript = async (script: ScriptItem) => {
    const fullText = `客户问：${script.question}\n\n标准回答：${script.answer}`;
    const success = await copyToClipboard(fullText);
    if (success) {
      showToast('话术已复制', 'success');
    }
  };

  const handleViewScriptDetail = (id: string) => {
    Taro.navigateTo({ url: `/pages/script-detail/index?id=${id}` });
  };

  if (loading) {
    return (
      <ScrollView className={styles.page} scrollY>
        <View style={{ padding: '80rpx 32rpx', textAlign: 'center' }}>
          <Text style={{ color: '#86909c' }}>加载中...</Text>
        </View>
      </ScrollView>
    );
  }

  if (!risk) {
    return (
      <ScrollView className={styles.page} scrollY>
        <EmptyState icon="📄" title="风险不存在" desc="该风险可能已被处理或不存在" />
      </ScrollView>
    );
  }

  const currentStatus = followRecord?.status || 'pending';
  const currentStatusInfo = getStatusInfo(currentStatus);

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.headerSection}>
        <View className={styles.statusRow}>
          <View 
            className={styles.statusTag} 
            style={{ background: currentStatusInfo.bgColor, color: currentStatusInfo.color }}
          >
            <Text className={styles.icon}>{currentStatusInfo.icon}</Text>
            <Text>{followRecord?.statusName || '待处理'}</Text>
          </View>
          {followRecord && (
            <Text style={{ marginLeft: 16, fontSize: 24, color: 'rgba(255,255,255,0.7)' }}>
              更新于 {followRecord.updateTime}
            </Text>
          )}
          <View style={{ marginLeft: 'auto' }}>
            <PriorityTag priority={risk.priority} />
          </View>
        </View>

        <Text className={styles.title}>{risk.title}</Text>

        <View className={styles.metaRow}>
          <View className={styles.sourceTag}>
            <Text className={styles.icon}>{getSourceIcon(risk.source)}</Text>
            <Text>{getSourceName(risk.source)}</Text>
          </View>
          <Text className={styles.metaItem}>{risk.sourceName}</Text>
          <View className={styles.growthBadge}>
            <Text>↑ {risk.growthRate}%</Text>
          </View>
          <Text className={styles.metaItem}>
            <Text className={styles.icon}>👥</Text>
            <Text>{risk.mentionCount}人提及</Text>
          </Text>
          <Text className={styles.metaItem}>
            <Text className={styles.icon}>📍</Text>
            <Text>{risk.city} · {risk.carModel}</Text>
          </Text>
        </View>
      </View>

      <View className={styles.contentSection}>
        <View className={styles.card}>
          <Text className={styles.sectionLabel}>
            <Text className={styles.icon}>💬</Text>
            <Text>典型原文</Text>
          </Text>
          <View className={styles.originalSection}>
            <Text className={styles.originalLabel}>车主原话</Text>
            <Text className={styles.originalText}>"{risk.originalText}"</Text>
          </View>
        </View>

        <View className={styles.card}>
          <Text className={styles.sectionLabel}>
            <Text className={styles.icon}>💡</Text>
            <Text>建议处理方案</Text>
          </Text>
          <Text className={styles.suggestedText}>{risk.suggestedAction}</Text>
        </View>

        <View className={styles.card}>
          <Text className={styles.sectionLabel}>
            <Text className={styles.icon}>📋</Text>
            <Text>跟进状态</Text>
          </Text>
          <View className={styles.followSection}>
            <Text className={styles.followLabel}>选择当前跟进状态：</Text>
            <View className={styles.statusOptions}>
              {followStatusList.map(status => (
                <View
                  key={status.id}
                  className={cn(styles.statusOption, currentStatus === status.id && styles.active)}
                  style={currentStatus === status.id ? { background: status.color } : {}}
                  onClick={() => handleStatusChange(status.id)}
                >
                  <Text className={styles.icon}>{status.icon}</Text>
                  <Text>{status.name}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View className={styles.scriptSection}>
          <View className={styles.scriptSectionTitle}>
            <Text className={styles.scriptSectionText}>
              <Text className={styles.icon}>🎯</Text>
              <Text>推荐话术</Text>
            </Text>
            <Text className={styles.scriptCount}>共 {relatedScripts.length} 条</Text>
          </View>

          {relatedScripts.length > 0 ? (
            relatedScripts.map(script => (
              <View 
                key={script.id} 
                className={styles.scriptCard}
                onClick={() => handleViewScriptDetail(script.id)}
              >
                <Text className={styles.scriptQuestion}>{script.question}</Text>
                <Text className={styles.scriptAnswer}>{script.answer}</Text>
                <View className={styles.scriptFooter}>
                  <Text className={styles.scriptCategory}>{script.categoryName}</Text>
                  <Button 
                    className={styles.copyBtn} 
                    onClick={(e) => { e.stopPropagation(); handleCopyScript(script); }}
                  >
                    <Text>复制话术</Text>
                  </Button>
                </View>
              </View>
            ))
          ) : (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>📭</Text>
              <Text className={styles.emptyText}>暂无推荐话术</Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
};

export default RiskDetailPage;
