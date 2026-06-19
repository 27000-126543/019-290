import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Input } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useAppContext } from '@/context/AppContext';
import { modelList } from '@/data/model';
import { CarModel } from '@/types';
import { cn, showToast } from '@/utils';
import styles from './index.module.scss';

const ModelSelectPage: React.FC = () => {
  const router = useRouter();
  const { selectedModel, setSelectedModel } = useAppContext();
  const [searchText, setSearchText] = useState('');
  const [activeBrand, setActiveBrand] = useState<string>('all');

  const fromGuide = router.params.from === 'guide';

  const brands = useMemo(() => {
    const brandSet = new Set(modelList.map(m => m.brand));
    return [{ id: 'all', name: '全部' }, ...Array.from(brandSet).map(b => ({ id: b, name: b }))];
  }, []);

  const filteredModels = useMemo(() => {
    let list = [...modelList];
    
    if (activeBrand !== 'all') {
      list = list.filter(m => m.brand === activeBrand);
    }
    
    if (searchText.trim()) {
      const keyword = searchText.trim().toLowerCase();
      list = list.filter(m => 
        m.name.toLowerCase().includes(keyword) ||
        m.brand.toLowerCase().includes(keyword) ||
        m.series.toLowerCase().includes(keyword)
      );
    }
    
    return list;
  }, [searchText, activeBrand]);

  const handleSelect = (model: CarModel) => {
    setSelectedModel(model);
    showToast(`已选择 ${model.name}`, 'success');
    console.log('[ModelSelect] 选择车型', model, { fromGuide });
    
    setTimeout(() => {
      if (fromGuide) {
        Taro.switchTab({ url: '/pages/risk/index' });
      } else {
        Taro.navigateBack({ delta: 1 });
      }
    }, 500);
  };

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.searchSection}>
        <View className={styles.searchBox}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.searchInput}
            placeholder="搜索车型、品牌、车系..."
            value={searchText}
            onInput={(e) => setSearchText(e.detail.value)}
            confirmType="search"
            focus
          />
        </View>
      </View>

      <View className={styles.brandFilter}>
        {brands.map(brand => (
          <View
            key={brand.id}
            className={cn(styles.brandItem, activeBrand === brand.id && styles.active)}
            onClick={() => setActiveBrand(brand.id)}
          >
            <Text>{brand.name}</Text>
          </View>
        ))}
      </View>

      <Text className={styles.sectionTitle}>
        {searchText.trim() || activeBrand !== 'all' 
          ? `搜索结果 (${filteredModels.length})` 
          : '全部车型'}
      </Text>

      <View className={styles.modelList}>
        {filteredModels.length > 0 ? (
          filteredModels.map(model => (
            <View
              key={model.id}
              className={cn(styles.modelItem, selectedModel?.id === model.id && styles.active)}
              onClick={() => handleSelect(model)}
            >
              <View className={styles.modelInfo}>
                <Text className={styles.modelName}>{model.name}</Text>
                <Text className={styles.modelBrand}>{model.brand} · {model.series}</Text>
              </View>
              {selectedModel?.id === model.id && (
                <Text className={styles.checkIcon}>✓</Text>
              )}
            </View>
          ))
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>🚗</Text>
            <Text className={styles.emptyText}>没有找到匹配的车型</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default ModelSelectPage;
