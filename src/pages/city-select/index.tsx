import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Input } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useAppContext } from '@/context/AppContext';
import { cityList } from '@/data/city';
import { City } from '@/types';
import { cn, showToast } from '@/utils';
import styles from './index.module.scss';

const hotCityIds = ['1', '2', '3', '4', '5', '8'];

const CitySelectPage: React.FC = () => {
  const router = useRouter();
  const { selectedCity, selectedModel, setSelectedCity } = useAppContext();
  const [searchText, setSearchText] = useState('');

  const fromGuide = router.params.from === 'guide';

  const filteredCities = useMemo(() => {
    if (!searchText.trim()) return cityList;
    const keyword = searchText.trim().toLowerCase();
    return cityList.filter(city => 
      city.name.toLowerCase().includes(keyword) ||
      city.province.toLowerCase().includes(keyword)
    );
  }, [searchText]);

  const hotCities = useMemo(() => {
    return cityList.filter(city => hotCityIds.includes(city.id));
  }, []);

  const handleSelect = (city: City) => {
    setSelectedCity(city);
    showToast(`已选择 ${city.name}`, 'success');
    console.log('[CitySelect] 选择城市', city, { fromGuide, hasModel: !!selectedModel });
    
    setTimeout(() => {
      if (fromGuide && !selectedModel) {
        Taro.redirectTo({ url: '/pages/model-select/index?from=guide' });
      } else {
        Taro.navigateBack({ delta: 1 });
      }
    }, 500);
  };

  const handleHotCitySelect = (city: City) => {
    handleSelect(city);
  };

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.searchSection}>
        <View className={styles.searchBox}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.searchInput}
            placeholder="搜索城市名称或省份..."
            value={searchText}
            onInput={(e) => setSearchText(e.detail.value)}
            confirmType="search"
            focus
          />
        </View>
      </View>

      {!searchText.trim() && (
        <>
          <Text className={styles.sectionTitle}>热门城市</Text>
          <View className={styles.hotCities}>
            {hotCities.map(city => (
              <View
                key={city.id}
                className={cn(styles.hotCityItem, selectedCity?.id === city.id && styles.active)}
                onClick={() => handleHotCitySelect(city)}
              >
                <Text>{city.name}</Text>
              </View>
            ))}
          </View>
        </>
      )}

      <Text className={styles.sectionTitle}>
        {searchText.trim() ? `搜索结果 (${filteredCities.length})` : '全部城市'}
      </Text>

      <View className={styles.cityList}>
        {filteredCities.length > 0 ? (
          filteredCities.map(city => (
            <View
              key={city.id}
              className={cn(styles.cityItem, selectedCity?.id === city.id && styles.active)}
              onClick={() => handleSelect(city)}
            >
              <View className={styles.cityInfo}>
                <Text className={styles.cityName}>{city.name}</Text>
                <Text className={styles.cityProvince}>{city.province}</Text>
              </View>
              {selectedCity?.id === city.id && (
                <Text className={styles.checkIcon}>✓</Text>
              )}
            </View>
          ))
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>🔍</Text>
            <Text className={styles.emptyText}>没有找到匹配的城市</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default CitySelectPage;
