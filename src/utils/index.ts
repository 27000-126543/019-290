import Taro from '@tarojs/taro';
import classNames from 'classnames';

export const cn = classNames;

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await Taro.setClipboardData({ data: text });
    console.log('[Utils] 复制成功', text.substring(0, 30) + '...');
    return true;
  } catch (error) {
    console.error('[Utils] 复制失败', error);
    return false;
  }
};

export const showToast = (title: string, icon: 'success' | 'error' | 'none' = 'none') => {
  Taro.showToast({
    title,
    icon,
    duration: 2000
  });
};

export const showModal = (content: string, title = '提示'): Promise<boolean> => {
  return new Promise((resolve) => {
    Taro.showModal({
      title,
      content,
      success: (res) => {
        resolve(res.confirm);
      },
      fail: () => {
        resolve(false);
      }
    });
  });
};

export const getSourceIcon = (source: string): string => {
  const iconMap: Record<string, string> = {
    wechat_group: '💬',
    complaint_platform: '📝',
    douyin_comment: '🎬',
    other: '📌'
  };
  return iconMap[source] || '📌';
};

export const getSourceName = (source: string): string => {
  const nameMap: Record<string, string> = {
    wechat_group: '车主群',
    complaint_platform: '投诉平台',
    douyin_comment: '短视频',
    other: '其他'
  };
  return nameMap[source] || '其他';
};

export const getPriorityColor = (priority: string): string => {
  const colorMap: Record<string, string> = {
    high: '#f53f3f',
    medium: '#ff7d00',
    low: '#00b42a'
  };
  return colorMap[priority] || '#86909c';
};

export const getPriorityBgColor = (priority: string): string => {
  const colorMap: Record<string, string> = {
    high: '#fff1f0',
    medium: '#fff7e6',
    low: '#f6ffed'
  };
  return colorMap[priority] || '#f5f6f7';
};

export const getPriorityName = (priority: string): string => {
  const nameMap: Record<string, string> = {
    high: '高优先',
    medium: '中优先',
    low: '低优先'
  };
  return nameMap[priority] || '普通';
};

export const getStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    pending: '#f53f3f',
    processing: '#ff7d00',
    resolved: '#00b42a'
  };
  return colorMap[status] || '#86909c';
};

export const getStatusBgColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    pending: '#fff1f0',
    processing: '#fff7e6',
    resolved: '#f6ffed'
  };
  return colorMap[status] || '#f5f6f7';
};

export const formatDate = (dateStr: string): string => {
  return dateStr;
};
