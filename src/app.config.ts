export default defineAppConfig({
  pages: [
    'pages/risk/index',
    'pages/script/index',
    'pages/feedback/index',
    'pages/city-select/index',
    'pages/model-select/index',
    'pages/script-detail/index',
    'pages/risk-detail/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#165dff',
    navigationBarTitleText: '召回舆情助手',
    navigationBarTextStyle: 'white',
    backgroundColor: '#f5f6f7'
  },
  tabBar: {
    color: '#86909c',
    selectedColor: '#165dff',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/risk/index',
        text: '今日风险'
      },
      {
        pagePath: 'pages/script/index',
        text: '客户话术'
      },
      {
        pagePath: 'pages/feedback/index',
        text: '门店反馈'
      }
    ]
  }
})
