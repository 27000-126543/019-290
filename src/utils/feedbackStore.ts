import Taro from '@tarojs/taro';
import { FeedbackItem } from '@/types';
import { feedbackList } from '@/data/feedback';

const STORAGE_KEY = 'feedback_list';

export const getFeedbackList = (): FeedbackItem[] => {
  try {
    const stored = Taro.getStorageSync(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      console.log('[feedbackStore] 从本地存储加载反馈数据', { count: parsed.length });
      return parsed;
    }
  } catch (error) {
    console.error('[feedbackStore] 读取本地存储失败', error);
  }
  return [...feedbackList];
};

export const saveFeedbackList = (list: FeedbackItem[]): void => {
  try {
    Taro.setStorageSync(STORAGE_KEY, JSON.stringify(list));
    console.log('[feedbackStore] 保存反馈数据到本地存储', { count: list.length });
  } catch (error) {
    console.error('[feedbackStore] 保存本地存储失败', error);
  }
};

export const addFeedback = (item: FeedbackItem): FeedbackItem[] => {
  const currentList = getFeedbackList();
  const newList = [item, ...currentList];
  saveFeedbackList(newList);
  console.log('[feedbackStore] 添加新反馈', item);
  return newList;
};

export const initializeFeedbackStore = (): void => {
  try {
    const stored = Taro.getStorageSync(STORAGE_KEY);
    if (!stored) {
      saveFeedbackList([...feedbackList]);
      console.log('[feedbackStore] 初始化反馈存储');
    }
  } catch (error) {
    console.error('[feedbackStore] 初始化失败', error);
    saveFeedbackList([...feedbackList]);
  }
};
