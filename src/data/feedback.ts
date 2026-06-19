import { FeedbackItem } from '@/types';

export const feedbackList: FeedbackItem[] = [
  {
    id: '1',
    type: 'high_frequency',
    typeName: '高频问题',
    title: '车主普遍关心召回是否影响二手车价格',
    description: '本周接待的15位车主中，有8位问到了召回对车辆保值率的影响，建议总部能准备更详细的说明材料。',
    customerCount: 8,
    submitTime: '2026-06-18 16:30',
    city: '上海',
    carModel: '帕萨特 2023款',
    status: 'processing',
    statusName: '处理中'
  },
  {
    id: '2',
    type: 'unresolved',
    typeName: '未解决案例',
    title: '车主拒绝召回，担心拆车影响密封性',
    description: '车主王先生表示车辆目前没有任何问题，担心拆解后装配工艺不如原厂，会出现异响或漏水等问题。已沟通3次仍拒绝回店。',
    sentiment: 'angry',
    sentimentName: '不满',
    submitTime: '2026-06-17 14:20',
    city: '北京',
    carModel: '迈腾 2023款',
    status: 'pending',
    statusName: '待处理'
  },
  {
    id: '3',
    type: 'customer_sentiment',
    typeName: '客户情绪',
    title: '车主因等待时间过长在店内大声抱怨',
    description: '车主李女士预约后到店等待3小时仍未开始作业，情绪激动，表示要向媒体投诉。已安排优先处理并赠送保养安抚。',
    sentiment: 'very_angry',
    sentimentName: '非常不满',
    submitTime: '2026-06-16 11:45',
    city: '广州',
    carModel: '凯美瑞 2023款',
    status: 'resolved',
    statusName: '已解决'
  },
  {
    id: '4',
    type: 'high_frequency',
    typeName: '高频问题',
    title: '车主询问能否异地召回',
    description: '近期有5位车主表示长期在外地工作，询问是否可以在工作地的4S店完成召回。',
    customerCount: 5,
    submitTime: '2026-06-15 09:15',
    city: '深圳',
    carModel: '雅阁 2023款',
    status: 'resolved',
    statusName: '已解决'
  },
  {
    id: '5',
    type: 'unresolved',
    typeName: '未解决案例',
    title: '车主质疑召回零件质量',
    description: '车主赵先生看到网上有人说召回用的是翻新件，坚持要求看新零件的包装和合格证明，否则不允许施工。',
    sentiment: 'neutral',
    sentimentName: '一般',
    submitTime: '2026-06-14 15:30',
    city: '杭州',
    carModel: '天籁 2023款',
    status: 'processing',
    statusName: '处理中'
  }
];

export const feedbackTypeList = [
  { id: 'high_frequency', name: '高频问题', icon: '📊', desc: '收集一线车主反复询问的问题' },
  { id: 'unresolved', name: '未解决案例', icon: '🔴', desc: '记录沟通多次仍无法说服的案例' },
  { id: 'customer_sentiment', name: '客户情绪', icon: '😊', desc: '反馈客户情绪波动和特殊情况' }
];

export const sentimentList = [
  { id: 'very_angry', name: '非常不满', icon: '😡', color: '#f53f3f' },
  { id: 'angry', name: '不满', icon: '😤', color: '#ff7d00' },
  { id: 'neutral', name: '一般', icon: '😐', color: '#86909c' },
  { id: 'satisfied', name: '满意', icon: '😊', color: '#00b42a' },
  { id: 'very_satisfied', name: '非常满意', icon: '😄', color: '#165dff' }
];
