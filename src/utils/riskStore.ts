import Taro from '@tarojs/taro';
import { RiskFollowRecord, RiskFollowStatus } from '@/types';

const STORAGE_KEY = 'risk_follow_records';

export const followStatusList: { id: RiskFollowStatus; name: string; icon: string; color: string; bgColor: string }[] = [
  { id: 'pending', name: '待处理', icon: '⏳', color: '#86909c', bgColor: '#f5f6f7' },
  { id: 'contacted', name: '已联系门店', icon: '📞', color: '#165dff', bgColor: '#e8f3ff' },
  { id: 'scripted', name: '已安排话术', icon: '💬', color: '#00b42a', bgColor: '#f6ffed' },
  { id: 'ignored', name: '暂不处理', icon: '⛔', color: '#ff7d00', bgColor: '#fff7e6' },
];

export const getFollowRecords = (): Record<string, RiskFollowRecord> => {
  try {
    const stored = Taro.getStorageSync(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      console.log('[riskStore] 从本地存储加载跟进记录', { count: Object.keys(parsed).length });
      return parsed;
    }
  } catch (error) {
    console.error('[riskStore] 读取本地存储失败', error);
  }
  return {};
};

export const saveFollowRecords = (records: Record<string, RiskFollowRecord>): void => {
  try {
    Taro.setStorageSync(STORAGE_KEY, JSON.stringify(records));
    console.log('[riskStore] 保存跟进记录到本地存储', { count: Object.keys(records).length });
  } catch (error) {
    console.error('[riskStore] 保存本地存储失败', error);
  }
};

export const getFollowStatus = (riskId: string): RiskFollowRecord | null => {
  const records = getFollowRecords();
  return records[riskId] || null;
};

export const setFollowStatus = (riskId: string, status: RiskFollowStatus, remark?: string): RiskFollowRecord => {
  const records = getFollowRecords();
  const statusInfo = followStatusList.find(s => s.id === status);
  
  const record: RiskFollowRecord = {
    riskId,
    status,
    statusName: statusInfo?.name || status,
    updateTime: new Date().toISOString().replace('T', ' ').substring(0, 16),
    remark
  };

  records[riskId] = record;
  saveFollowRecords(records);
  console.log('[riskStore] 更新跟进状态', { riskId, status, statusName: record.statusName });
  return record;
};

export const getStatusInfo = (status: RiskFollowStatus) => {
  return followStatusList.find(s => s.id === status) || followStatusList[0];
};
