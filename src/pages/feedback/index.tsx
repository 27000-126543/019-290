import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, Input, Textarea, Button } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import { useAppContext } from '@/context/AppContext';
import { feedbackTypeList, sentimentList } from '@/data/feedback';
import { FeedbackItem, FeedbackType, CustomerSentiment } from '@/types';
import { cn, showToast } from '@/utils';
import { getFeedbackList, addFeedback, initializeFeedbackStore } from '@/utils/feedbackStore';
import FeedbackCard from '@/components/FeedbackCard';
import EmptyState from '@/components/EmptyState';
import styles from './index.module.scss';

const tabOptions = [
  { id: 'submit', name: '提交反馈' },
  { id: 'history', name: '历史记录' }
];

const statusFilterOptions = [
  { id: 'all', name: '全部状态' },
  { id: 'pending', name: '待处理' },
  { id: 'processing', name: '处理中' },
  { id: 'resolved', name: '已解决' }
];

const typeFilterOptions = [
  { id: 'all', name: '全部类型' },
  { id: 'high_frequency', name: '高频问题' },
  { id: 'unresolved', name: '未解决案例' },
  { id: 'customer_sentiment', name: '客户情绪' }
];

const modelFilterOptions = [
  { id: 'all', name: '全部车型' },
  { id: 'current', name: '当前车型' }
];

const FeedbackPage: React.FC = () => {
  const { selectedCity, selectedModel } = useAppContext();
  const [activeTab, setActiveTab] = useState<string>('submit');
  const [activeStatusFilter, setActiveStatusFilter] = useState<string>('all');
  const [activeTypeFilter, setActiveTypeFilter] = useState<string>('all');
  const [activeModelFilter, setActiveModelFilter] = useState<string>('all');
  const [list, setList] = useState<FeedbackItem[]>([]);
  const [allFeedbacks, setAllFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const [formData, setFormData] = useState({
    type: '' as FeedbackType | '',
    title: '',
    description: '',
    sentiment: '' as CustomerSentiment | '',
    customerCount: 1
  });

  useEffect(() => {
    initializeFeedbackStore();
    const stored = getFeedbackList();
    setAllFeedbacks(stored);
    setInitialized(true);
    console.log('[FeedbackPage] 初始化反馈数据', { count: stored.length });
  }, []);

  useEffect(() => {
    if (initialized && activeTab === 'history') {
      filterFeedbacks();
    }
  }, [initialized, activeTab, activeStatusFilter, activeTypeFilter, activeModelFilter, selectedCity, selectedModel, allFeedbacks]);

  usePullDownRefresh(() => {
    const stored = getFeedbackList();
    setAllFeedbacks(stored);
    Taro.stopPullDownRefresh();
    console.log('[FeedbackPage] 下拉刷新完成', { count: stored.length });
  });

  const filterFeedbacks = () => {
    let filteredList = [...allFeedbacks];
    
    if (selectedCity) {
      filteredList = filteredList.filter(item => item.city === selectedCity.name);
    }
    
    if (activeModelFilter === 'current' && selectedModel) {
      filteredList = filteredList.filter(item => item.carModel === selectedModel.name);
    }
    
    if (activeTypeFilter !== 'all') {
      filteredList = filteredList.filter(item => item.type === activeTypeFilter);
    }
    
    if (activeStatusFilter !== 'all') {
      filteredList = filteredList.filter(item => item.status === activeStatusFilter);
    }
    
    filteredList.sort((a, b) => 
      new Date(b.submitTime).getTime() - new Date(a.submitTime).getTime()
    );
    
    setList(filteredList);
    console.log('[FeedbackPage] 过滤反馈数据', { 
      count: filteredList.length, 
      city: selectedCity?.name,
      model: activeModelFilter === 'current' ? selectedModel?.name : 'all',
      type: activeTypeFilter,
      status: activeStatusFilter
    });
  };

  const handleTypeSelect = (type: FeedbackType) => {
    setFormData(prev => ({ ...prev, type }));
  };

  const handleSentimentSelect = (sentiment: CustomerSentiment) => {
    setFormData(prev => ({ ...prev, sentiment }));
  };

  const handleCountChange = (delta: number) => {
    setFormData(prev => ({
      ...prev,
      customerCount: Math.max(1, Math.min(100, prev.customerCount + delta))
    }));
  };

  const isFormValid = useMemo(() => {
    return formData.type && formData.title.trim() && formData.description.trim();
  }, [formData]);

  const handleSubmit = async () => {
    if (!isFormValid) {
      showToast('请填写完整信息');
      return;
    }

    if (!selectedCity || !selectedModel) {
      showToast('请先选择城市和车型');
      return;
    }

    setSubmitting(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const typeInfo = feedbackTypeList.find(t => t.id === formData.type);
      const sentimentInfo = formData.sentiment 
        ? sentimentList.find(s => s.id === formData.sentiment) 
        : null;

      const newFeedback: FeedbackItem = {
        id: Date.now().toString(),
        type: formData.type as FeedbackType,
        typeName: typeInfo?.name || '',
        title: formData.title,
        description: formData.description,
        sentiment: formData.sentiment || undefined,
        sentimentName: sentimentInfo?.name || undefined,
        customerCount: formData.type === 'high_frequency' ? formData.customerCount : undefined,
        submitTime: new Date().toISOString().replace('T', ' ').substring(0, 16),
        city: selectedCity.name,
        carModel: selectedModel.name,
        status: 'pending',
        statusName: '待处理'
      };

      const updatedList = addFeedback(newFeedback);
      setAllFeedbacks(updatedList);
      
      console.log('[FeedbackPage] 提交反馈成功', newFeedback);
      
      showToast('提交成功', 'success');
      
      setFormData({
        type: '',
        title: '',
        description: '',
        sentiment: '',
        customerCount: 1
      });
      
      setActiveTab('history');
      setActiveStatusFilter('pending');
    } catch (error) {
      console.error('[FeedbackPage] 提交失败', error);
      showToast('提交失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const stats = useMemo(() => {
    const pendingCount = allFeedbacks.filter(item => item.status === 'pending').length;
    const totalCount = allFeedbacks.length;
    return { pendingCount, totalCount };
  }, [allFeedbacks]);

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.headerSection}>
        <Text className={styles.pageTitle}>门店反馈</Text>
        <Text className={styles.pageSubtitle}>收集一线问题，助力总部优化召回政策</Text>
        
        <View className={styles.statsRow}>
          <View className={styles.statCard}>
            <Text className={styles.statNumber}>{stats.totalCount}</Text>
            <Text className={styles.statLabel}>总反馈数</Text>
          </View>
          <View className={styles.statCard}>
            <Text className={cn(styles.statNumber, styles.highlight)}>{stats.pendingCount}</Text>
            <Text className={styles.statLabel}>待处理</Text>
          </View>
        </View>
      </View>

      <View className={styles.tabs}>
        {tabOptions.map(tab => (
          <View
            key={tab.id}
            className={cn(styles.tabItem, activeTab === tab.id && styles.active)}
            onClick={() => setActiveTab(tab.id)}
          >
            <Text>{tab.name}</Text>
          </View>
        ))}
      </View>

      {activeTab === 'submit' ? (
        <View className={styles.submitForm}>
          <View className={styles.formGroup}>
            <Text className={styles.formLabel}>
              反馈类型<Text className={styles.required}>*</Text>
            </Text>
            <View className={styles.typeGrid}>
              {feedbackTypeList.map(type => (
                <View
                  key={type.id}
                  className={cn(styles.typeOption, formData.type === type.id && styles.active)}
                  onClick={() => handleTypeSelect(type.id as FeedbackType)}
                >
                  <Text className={styles.typeIcon}>{type.icon}</Text>
                  <View className={styles.typeContent}>
                    <Text className={styles.typeName}>{type.name}</Text>
                    <Text className={styles.typeDesc}>{type.desc}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <View className={styles.formGroup}>
            <Text className={styles.formLabel}>
              问题标题<Text className={styles.required}>*</Text>
            </Text>
            <Input
              className={styles.textInput}
              placeholder="请简要描述问题"
              value={formData.title}
              onInput={(e) => setFormData(prev => ({ ...prev, title: e.detail.value }))}
              maxlength={50}
            />
            <View className={styles.counterRow}>
              <Text>{formData.title.length}/50</Text>
            </View>
          </View>

          <View className={styles.formGroup}>
            <Text className={styles.formLabel}>
              详细描述<Text className={styles.required}>*</Text>
            </Text>
            <Textarea
              className={styles.textarea}
              placeholder="请详细描述遇到的问题、客户诉求等..."
              value={formData.description}
              onInput={(e) => setFormData(prev => ({ ...prev, description: e.detail.value }))}
              maxlength={500}
            />
            <View className={styles.counterRow}>
              <Text>{formData.description.length}/500</Text>
            </View>
          </View>

          {formData.type === 'high_frequency' && (
            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>涉及客户数量</Text>
              <View className={styles.customerCountInput}>
                <View
                  className={cn(styles.countBtn, formData.customerCount <= 1 && styles.disabled)}
                  onClick={() => formData.customerCount > 1 && handleCountChange(-1)}
                >
                  <Text>-</Text>
                </View>
                <Text className={styles.countValue}>{formData.customerCount}</Text>
                <View
                  className={cn(styles.countBtn, formData.customerCount >= 100 && styles.disabled)}
                  onClick={() => formData.customerCount < 100 && handleCountChange(1)}
                >
                  <Text>+</Text>
                </View>
                <Text className={styles.countHint}>位客户</Text>
              </View>
            </View>
          )}

          {(formData.type === 'unresolved' || formData.type === 'customer_sentiment') && (
            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>客户情绪</Text>
              <View className={styles.sentimentRow}>
                {sentimentList.map(sentiment => (
                  <View
                    key={sentiment.id}
                    className={cn(styles.sentimentOption, formData.sentiment === sentiment.id && styles.active)}
                    onClick={() => handleSentimentSelect(sentiment.id as CustomerSentiment)}
                  >
                    <Text className={styles.sentimentIcon}>{sentiment.icon}</Text>
                    <Text className={styles.sentimentName}>{sentiment.name}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <Button
            className={cn(styles.submitBtn, !isFormValid && styles.disabled)}
            onClick={handleSubmit}
            disabled={!isFormValid || submitting}
          >
            <Text>{submitting ? '提交中...' : '提交反馈'}</Text>
          </Button>
        </View>
      ) : (
        <>
          <View className={styles.filterRow}>
            {statusFilterOptions.map(option => (
              <View
                key={option.id}
                className={cn(styles.filterItem, activeStatusFilter === option.id && styles.active)}
                onClick={() => setActiveStatusFilter(option.id)}
              >
                <Text>{option.name}</Text>
              </View>
            ))}
          </View>

          <View className={styles.filterRow}>
            {typeFilterOptions.map(option => (
              <View
                key={option.id}
                className={cn(styles.filterItem, activeTypeFilter === option.id && styles.active)}
                onClick={() => setActiveTypeFilter(option.id)}
              >
                <Text>{option.name}</Text>
              </View>
            ))}
          </View>

          <View className={styles.filterRow}>
            {modelFilterOptions.map(option => (
              <View
                key={option.id}
                className={cn(styles.filterItem, activeModelFilter === option.id && styles.active)}
                onClick={() => setActiveModelFilter(option.id)}
              >
                <Text>
                  {option.id === 'current' && selectedModel 
                    ? `${selectedModel.name}` 
                    : option.name}
                </Text>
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
                <FeedbackCard key={item.id} data={item} />
              ))
            ) : (
              <EmptyState
                icon="📝"
                title="暂无反馈记录"
                desc={selectedCity || selectedModel ? '当前筛选条件下没有相关记录，试试调整筛选条件' : '请先选择负责城市和车型'}
              />
            )}
          </View>
        </>
      )}
    </ScrollView>
  );
};

export default FeedbackPage;
