import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/dashboard'
    },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: () => import('@/pages/Dashboard/index.vue'),
      meta: { title: '工作台总览' }
    },
    {
      path: '/routes',
      name: 'Routes',
      component: () => import('@/pages/Routes/index.vue'),
      meta: { title: '班车线路管理' }
    },
    {
      path: '/stations',
      name: 'Stations',
      component: () => import('@/pages/Stations/index.vue'),
      meta: { title: '候车站点管理' }
    },
    {
      path: '/queue-prediction',
      name: 'QueuePrediction',
      component: () => import('@/pages/QueuePrediction/index.vue'),
      meta: { title: '排队预测工作区' }
    },
    {
      path: '/temp-bus',
      name: 'TempBus',
      component: () => import('@/pages/TempBus/index.vue'),
      meta: { title: '临时加车规则沙盒' }
    },
    {
      path: '/exceptions',
      name: 'Exceptions',
      component: () => import('@/pages/Exceptions/index.vue'),
      meta: { title: '异常分诊队列' }
    },
    {
      path: '/analytics',
      name: 'Analytics',
      component: () => import('@/pages/Analytics/index.vue'),
      meta: { title: '数据分析面板' }
    },
    {
      path: '/data-management',
      name: 'DataManagement',
      component: () => import('@/pages/DataManagement/index.vue'),
      meta: { title: '数据管理与导入导出' }
    }
  ]
})

export default router
