import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import Taro from '@tarojs/taro';
import { City, CarModel, AppContextType } from '@/types';

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedCity, setSelectedCityState] = useState<City | null>(null);
  const [selectedModel, setSelectedModelState] = useState<CarModel | null>(null);

  useEffect(() => {
    try {
      const savedCity = Taro.getStorageSync('selectedCity');
      const savedModel = Taro.getStorageSync('selectedModel');
      if (savedCity) setSelectedCityState(JSON.parse(savedCity));
      if (savedModel) setSelectedModelState(JSON.parse(savedModel));
      console.log('[AppContext] 加载已保存的偏好设置', { city: savedCity?.name, model: savedModel?.name });
    } catch (error) {
      console.error('[AppContext] 加载偏好设置失败', error);
    }
  }, []);

  const setSelectedCity = (city: City) => {
    setSelectedCityState(city);
    try {
      Taro.setStorageSync('selectedCity', JSON.stringify(city));
      console.log('[AppContext] 保存城市选择', city.name);
    } catch (error) {
      console.error('[AppContext] 保存城市选择失败', error);
    }
  };

  const setSelectedModel = (model: CarModel) => {
    setSelectedModelState(model);
    try {
      Taro.setStorageSync('selectedModel', JSON.stringify(model));
      console.log('[AppContext] 保存车型选择', model.name);
    } catch (error) {
      console.error('[AppContext] 保存车型选择失败', error);
    }
  };

  const hasSelectedPreferences = !!(selectedCity && selectedModel);

  return (
    <AppContext.Provider value={{
      selectedCity,
      selectedModel,
      setSelectedCity,
      setSelectedModel,
      hasSelectedPreferences
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
