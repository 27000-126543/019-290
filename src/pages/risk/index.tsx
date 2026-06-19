import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import { useAppContext } from '@/context/AppContext';
import { riskList } from '@/data/risk';
import { RiskItem, RiskFollowRecord } from '@/types';
import { cn, showToast } from '@/utils';
import { getFollowRecords } from '@/utils/riskStore';
import RiskCard from '@/components/RiskCard';
import EmptyState from '@/components/EmptyState';
import styles from './index.module.scss';

const filterOptions = [
  { id: 'all', name: '全部' },
  { id: 'high', name: '高优先' },
  { id: 'medium', name: '中优先' },
  { id: 'low', name: '低优先' }
];

const sourceFilterOptions = [
  { id: 'all', name: '全部来源' },
  { id: 'wechat_group', name: '车主群' },
  { id: 'complaint_platform', name: '投诉平台' },
  { id: 'douyin_comment', name: '短视频' }
];

const followFilterOptions = [
  { id: 'all', name: '全部状态' },
  { id: 'pending', name: '待处理' },
  { id: 'contacted', name: '已联系' },
  { id: 'scripted', name: '已安排话术' },
  { id: 'ignored', name: '暂不处理' }
];

const RiskPage: React.FC = () => {
  const { selectedCity, selectedModel, hasSelectedPreferences } = useAppContext();
  const [showGuide, setShowGuide] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [activeSource, setActiveSource] = useState<string>('all');
  const [activeFollow, setActiveFollow] = useState<string>('all');
  const [list, setList] = useState<RiskItem[]>([]);
  const [followRecords, setFollowRecords] = useState<Record<string, RiskFollowRecord>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hasSelectedPreferences) {
      setShowGuide(true);
    }
  }, [hasSelectedPreferences]);

  useEffect(() => {
    loadData();
  }, [selectedCity, selectedModel, activeFilter, activeSource, activeFollow]);

  useDidShow(() => {
    if (!hasSelectedPreferences) {
      setShowGuide(true);
    } else {
      const records = getFollowRecords();
      setFollowRecords(records);
      loadData();
    }
  });

  usePullDownRefresh(() => {
    const records = getFollowRecords();
    setFollowRecords(records);
    loadData().then(() => {
      Taro.stopPullDownRefresh();
    });
  });

  const loadData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const records = getFollowRecords();
      setFollowRecords(records);
      
      let filteredList = [...riskList];
      
      if (selectedCity) {
        filteredList = filteredList.filter(item => item.city === selectedCity.name);
      }
      
      if (selectedModel) {
        filteredList = filteredList.filter(item => item.carModel === selectedModel.name);
      }
      
      if (activeFilter !== 'all') {
        filteredList = filteredList.filter(item => item.priority === activeFilter);
      }
      
      if (activeSource !== 'all') {
        filteredList = filteredList.filter(item => item.source === activeSource);
      }

      if (activeFollow !== 'all') {
        filteredList = filteredList.filter(item => {
          const record = records[item.id];
          const status = record?.status || 'pending';
          return status === activeFollow;
        });
      }
      
      filteredList.sort((a, b) => b.growthRate - a.growthRate);
      
      setList(filteredList);
      console.log('[RiskPage] 加载风险数据', { 
        count: filteredList.length, 
        city: selectedCity?.name, 
        model: selectedModel?.name,
        followStatus: activeFollow
      });
    } catch (error) {
      console.error('[RiskPage] 加载数据失败', error);
      showToast('加载失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleCityClick = () => {
    Taro.navigateTo({ url: '/pages/city-select/index' });
  };

  const handleModelClick = () => {
    Taro.navigateTo({ url: '/pages/model-select/index' });
  };

  const handleGuideConfirm = () => {
    setShowGuide(false);
    Taro.navigateTo({ url: '/pages/city-select/index?from=guide' });
  };

  const stats = useMemo(() => {
    const highCount = list.filter(item => item.priority === 'high').length;
    const totalMentions = list.reduce((sum, item) => sum + item.mentionCount, 0);
    return { highCount, totalMentions, totalCount: list.length };
  }, [list]);

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.headerSection}>
        <View className={styles.selectorRow}>
          <View className={styles.selectorItem} onClick={handleCityClick}>
            <View className={styles.selectorLeft}>
              <Text className={styles.selectorIcon}>📍</Text>
              <View className={styles.selectorText}>
                <Text className={styles.selectorLabel}>负责城市</Text>
                <Text className={styles.selectorValue}>
                  {selectedCity ? selectedCity.name : '请选择'}
                </Text>
              </View>
            </View>
            <Text className={styles.selectorArrow}>›</Text>
          </View>
          <View className={styles.selectorItem} onClick={handleModelClick}>
            <View className={styles.selectorLeft}>
              <Text className={styles.selectorIcon}>🚗</Text>
              <View className={styles.selectorText}>
                <Text className={styles.selectorLabel}>负责车型</Text>
                <Text className={styles.selectorValue}>
                  {selectedModel ? selectedModel.name : '请选择'}
                </Text>
              </View>
            </View>
            <Text className={styles.selectorArrow}>›</Text>
          </View>
        </View>

        <View className={styles.statsRow}>
          <View className={styles.statCard}>
            <Text className={styles.statNumber}>{stats.totalCount}</Text>
            <Text className={styles.statLabel}>风险问题</Text>
          </View>
          <View className={styles.statCard}>
            <Text className={cn(styles.statNumber, styles.highlight)}>{stats.highCount}</Text>
            <Text className={styles.statLabel}>高优先级</Text>
          </View>
          <View className={styles.statCard}>
            <Text className={styles.statNumber}>{stats.totalMentions}</Text>
            <Text className={styles.statLabel}>用户提及</Text>
          </View>
        </View>
      </View>

      <View className={styles.sectionTitle}>
        <Text className={styles.sectionTitleText}>风险问题列表</Text>
        <Text className={styles.sectionSubtitle}>按增长率排序</Text>
      </View>

      <View className={styles.filterRow}>
        {filterOptions.map(option => (
          <View
            key={option.id}
            className={cn(styles.filterItem, activeFilter === option.id && styles.active)}
            onClick={() => setActiveFilter(option.id)}
          >
            <Text>{option.name}</Text>
          </View>
        ))}
      </View>

      <View className={styles.filterRow}>
        {sourceFilterOptions.map(option => (
          <View
            key={option.id}
            className={cn(styles.filterItem, activeSource === option.id && styles.active)}
            onClick={() => setActiveSource(option.id)}
          >
            <Text>{option.name}</Text>
          </View>
        ))}
      </View>

      <View className={styles.filterRow}>
        {followFilterOptions.map(option => (
          <View
            key={option.id}
            className={cn(styles.filterItem, activeFollow === option.id && styles.active)}
            onClick={() => setActiveFollow(option.id)}
          >
            <Text>{option.name}</Text>
          </View>
        ))}
      </View>

      <View className={styles.listContainer}>
        {loading ? (
          <View className={styles.loadingMore}>
            <Text>加载中...</Text>
          </View>
        ) : list.length > 0 ? (
          list.map(item => (
            <RiskCard key={item.id} data={item} followRecord={followRecords[item.id]} />
          ))
        ) : (
          <EmptyState
            icon="🔍"
            title="暂无风险问题"
            desc={hasSelectedPreferences ? '当前筛选条件下没有相关数据，试试调整筛选条件' : '请先选择负责城市和车型'}
          />
        )}
      </View>

      {showGuide && (
        <View className={styles.guideMask}>
          <View className={styles.guideCard}>
            <Text className={styles.guideIcon}>👋</Text>
            <Text className={styles.guideTitle}>欢迎使用召回舆情助手</Text>
            <Text className={styles.guideDesc}>
              请先选择您负责的城市和车型，系统将为您展示相关的召回舆情风险和处理建议。
            </Text>
            <Button className={styles.guideBtn} onClick={handleGuideConfirm}>
              <Text>开始设置</Text>
            </Button>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

export default RiskPage;
