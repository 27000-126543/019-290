import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, Input } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import { scriptList, categoryList } from '@/data/script';
import { ScriptItem, ScriptCategory } from '@/types';
import { cn, showToast } from '@/utils';
import ScriptCard from '@/components/ScriptCard';
import EmptyState from '@/components/EmptyState';
import styles from './index.module.scss';

const ScriptPage: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [list, setList] = useState<ScriptItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [activeCategory, searchText]);

  usePullDownRefresh(() => {
    loadData().then(() => {
      Taro.stopPullDownRefresh();
    });
  });

  const loadData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      let filteredList = [...scriptList];
      
      if (activeCategory !== 'all') {
        filteredList = filteredList.filter(item => item.category === activeCategory);
      }
      
      if (searchText.trim()) {
        const keyword = searchText.trim().toLowerCase();
        filteredList = filteredList.filter(item => 
          item.question.toLowerCase().includes(keyword) ||
          item.answer.toLowerCase().includes(keyword) ||
          item.keywords.some(k => k.toLowerCase().includes(keyword))
        );
      }
      
      setList(filteredList);
      console.log('[ScriptPage] 加载话术数据', { 
        count: filteredList.length, 
        category: activeCategory,
        search: searchText
      });
    } catch (error) {
      console.error('[ScriptPage] 加载数据失败', error);
      showToast('加载失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (id: string) => {
    Taro.navigateTo({ url: `/pages/script-detail/index?id=${id}` });
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: scriptList.length };
    scriptList.forEach(item => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, []);

  const allCategories = [
    { id: 'all', name: '全部话术', icon: '📋' },
    ...categoryList
  ];

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.searchSection}>
        <Text className={styles.pageTitle}>客户话术</Text>
        <Text className={styles.pageSubtitle}>总部公告拆解，一键复制给门店顾问</Text>
        <View className={styles.searchBox}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.searchInput}
            placeholder="搜索问题、关键词..."
            value={searchText}
            onInput={(e) => setSearchText(e.detail.value)}
            confirmType="search"
          />
        </View>
      </View>

      <View className={styles.categorySection}>
        <View className={styles.categoryGrid}>
          {allCategories.map(category => (
            <View
              key={category.id}
              className={cn(styles.categoryItem, activeCategory === category.id && styles.active)}
              onClick={() => setActiveCategory(category.id)}
            >
              <Text className={styles.categoryIcon}>{category.icon}</Text>
              <View className={styles.categoryText}>
                <Text className={styles.categoryName}>{category.name}</Text>
                <Text className={styles.categoryCount}>
                  {categoryCounts[category.id] || 0} 条话术
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.sectionTitle}>
        <Text className={styles.sectionTitleText}>话术列表</Text>
        <Text className={styles.sectionSubtitle}>共 {list.length} 条</Text>
      </View>

      <View className={styles.listContainer}>
        {loading ? (
          <View className={styles.loadingMore}>
            <Text>加载中...</Text>
          </View>
        ) : list.length > 0 ? (
          list.map(item => (
            <ScriptCard
              key={item.id}
              data={item}
              onViewDetail={handleViewDetail}
            />
          ))
        ) : (
          <EmptyState
            icon="💬"
            title="暂无匹配话术"
            desc={searchText ? '试试其他关键词搜索' : '当前分类下暂无话术'}
          />
        )}
      </View>
    </ScrollView>
  );
};

export default ScriptPage;
