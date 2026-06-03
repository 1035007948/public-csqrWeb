<template>
  <div class="analytics-page">
    <div class="page-header">
      <h1>平均候车时长图表钻取面板</h1>
      <p class="subtitle">多维度数据分析，支持按日/批次/责任角色聚合查看</p>
    </div>

    <el-row :gutter="16" class="filter-bar">
      <el-col :xs="24" :sm="8">
        <el-select v-model="dimension" placeholder="选择分析维度" size="large">
          <el-option label="按日期分析" value="date" />
          <el-option label="按批次分析" value="batch" />
          <el-option label="按角色分析" value="role" />
          <el-option label="按站点分析" value="station" />
        </el-select>
      </el-col>
      <el-col :xs="24" :sm="8">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          size="large"
          style="width: 100%"
        />
      </el-col>
      <el-col :xs="24" :sm="8">
        <el-button type="primary" size="large" style="width: 100%" @click="refreshData">
          刷新数据
        </el-button>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="metrics-row">
      <el-col :xs="24" :sm="6">
        <MetricCard
          title="平均候车时长"
          :value="avgWaitTime"
          icon="Timer"
          format="raw"
          suffix="分钟"
          :trend="-5.2"
        />
      </el-col>
      <el-col :xs="24" :sm="6">
        <MetricCard
          title="最大候车时长"
          :value="maxWaitTime"
          icon="Warning"
          format="raw"
          suffix="分钟"
        />
      </el-col>
      <el-col :xs="24" :sm="6">
        <MetricCard
          title="满载率均值"
          :value="avgLoadRate"
          icon="TrendCharts"
          format="percent"
        />
      </el-col>
      <el-col :xs="24" :sm="6">
        <MetricCard
          title="加车命中率"
          :value="busHitRate"
          icon="SuccessFilled"
          format="percent"
          :trend="12.3"
        />
      </elCol>
    </el-row>

    <el-row :gutter="16">
      <el-col :xs="24" :lg="16">
        <ChartWidget
          title="候车时长趋势图（可点击钻取）"
          :chart-option="waitTimeTrendOption"
          @chart-click="handleChartClick"
        />

        <ChartWidget
          title="各时段排队人数热力分布"
          :chart-option="heatmapOption"
          style="margin-top: 20px;"
        />
      </el-col>

      <el-col :xs="24" :lg="8">
        <ChartWidget
          title="线路容量利用率对比"
          :chart-option="capacityUtilOption"
        />

        <el-card shadow="hover" style="margin-top: 20px;">
          <template #header>
            <span>明细数据列表</span>
          </template>

          <el-table :data="detailData" size="small" stripe max-height="300">
            <el-table-column prop="name" label="名称" show-overflow-tooltip />
            <el-table-column prop="waitTime" label="候车时长(分)" width="100" align="center" sortable />
            <el-table-column prop="loadRate" label="满载率" width="90" align="center">
              <template #default="{ row }">
                {{ (row.loadRate * 100).toFixed(1) }}%
              </template>
            </el-table-column>
            <el-table-column prop="queueCount" label="排队人数" width="90" align="center" />
            <el-table-column label="操作" width="80" fixed="right">
              <template #default="{ row }">
                <el-button text type="primary" size="small" @click="viewDetail(row)">
                  详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="detailDialogVisible" :title="`详细数据 - ${currentDetail?.name}`" width="800px">
      <div class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="名称">{{ currentDetail?.name }}</el-descriptions-item>
          <el-descriptions-item label="候车时长">{{ currentDetail?.waitTime }} 分钟</el-descriptions-item>
          <el-descriptions-item label="满载率">{{ ((currentDetail?.loadRate || 0) * 100).toFixed(1) }}%</el-descriptions-item>
          <el-descriptions-item label="排队人数">{{ currentDetail?.queueCount }} 人</el-descriptions-item>
          <el-descriptions-item label="加车次数">{{ currentDetail?.addBusCount || 0 }} 次</el-descriptions-item>
          <el-descriptions-item label="满意度">{{ currentDetail?.satisfaction || '-' }}</el-descriptions-item>
        </el-descriptions>

        <el-divider />

        <h4>历史趋势</h4>
        <ChartWidget :chart-option="detailTrendOption" />
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Timer, Warning, TrendCharts, SuccessFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import MetricCard from '@/components/Common/MetricCard.vue'
import ChartWidget from '@/components/Common/ChartWidget.vue'

const dimension = ref('date')
const dateRange = ref<[string, string] | null>(null)
const detailDialogVisible = ref(false)
const currentDetail = ref<any>(null)

const avgWaitTime = computed(() => 7.2)
const maxWaitTime = computed(() => 18)
const avgLoadRate = computed(() => 82.5)
const busHitRate = computed(() => 87.3)

const waitTimeTrendOption = computed(() => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'cross' }
  },
  legend: {
    data: ['候车时长', '目标值'],
    bottom: 0
  },
  xAxis: {
    type: 'category',
    data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    axisLabel: { rotate: 30 }
  },
  yAxis: [
    {
      type: 'value',
      name: '分钟',
      position: 'left'
    }
  ],
  series: [
    {
      name: '候车时长',
      type: 'line',
      data: [8.5, 7.2, 6.8, 7.5, 9.2, 5.5, 4.8],
      smooth: true,
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ]
        }
      },
      lineStyle: { width: 3 },
      markLine: {
        data: [{ yAxis: 10, name: '预警线' }],
        lineStyle: { color: '#f56c6c', type: 'dashed' }
      }
    },
    {
      name: '目标值',
      type: 'line',
      data: [8, 8, 8, 8, 8, 8, 8],
      lineStyle: { type: 'dashed', color: '#67c23a' }
    }
  ]
}))

const heatmapOption = computed(() => ({
  tooltip: {
    position: 'top',
    formatter: function(params: any) {
      return `${params.data[0]}时 - ${params.data[1]}站<br/>排队：${params.data[2]}人`
    }
  },
  grid: {
    top: '10%',
    left: '15%',
    right: '15%',
    bottom: '25%'
  },
  xAxis: {
    type: 'category',
    data: Array.from({ length: 14 }, (_, i) => `${String(i + 6).padStart(2, '0')}:00`),
    splitArea: { show: true },
    axisLabel: { rotate: 45 }
  },
  yAxis: {
    type: 'category',
    data: ['北门', '南门', '东苑', '图书馆', '体育馆', '实验楼'],
    splitArea: { show: true }
  },
  visualMap: {
    min: 0,
    max: 200,
    calculable: true,
    orient: 'horizontal',
    left: 'center',
    bottom: '0%',
    inRange: {
      color: ['#f0f9eb', '#d4edda', '#c3e6cb', '#b1dfbb', '#95d8a0', '#73c677', '#52bf56', '#3cb44b', '#2aa136', '#228b22']
    }
  },
  series: [{
    type: 'heatmap',
    data: [
      [0, 0, 65], [1, 0, 132], [2, 0, 95], [3, 0, 68], [4, 0, 72],
      [5, 0, 88], [6, 0, 75], [7, 0, 62], [8, 0, 58], [9, 0, 78],
      [10, 0, 145], [11, 0, 185], [12, 0, 92], [13, 0, 45],
      [0, 1, 45], [1, 1, 125], [2, 1, 112], [3, 1, 85], [4, 1, 78],
      [5, 1, 92], [6, 1, 88], [7, 1, 72], [8, 1, 65], [9, 1, 82],
      [10, 1, 155], [11, 1, 178], [12, 1, 98], [13, 1, 55],
      [0, 2, 35], [1, 2, 55], [2, 2, 48], [3, 2, 42], [4, 2, 45],
      [5, 2, 56], [6, 2, 62], [7, 2, 48], [8, 2, 38], [9, 2, 42],
      [10, 2, 72], [11, 2, 85], [12, 2, 52], [13, 2, 28]
    ],
    label: {
      show: false
    },
    emphasis: {
      itemStyle: {
        shadowBlur: 10,
        shadowColor: 'rgba(0, 0, 0, 0.5)'
      }
    }
  }]
}))

const capacityUtilOption = computed(() => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'shadow' }
  },
  legend: {
    data: ['当前使用率', '设计容量'],
    bottom: 0
  },
  xAxis: {
    type: 'category',
    data: ['主干线', '环线', '实验专线', '快速线'],
    axisLabel: { rotate: 20 }
  },
  yAxis: {
    type: 'value',
    name: '%',
    max: 100
  },
  series: [
    {
      name: '当前使用率',
      type: 'bar',
      data: [87, 72, 64, 93],
      itemStyle: {
        color: function(params: any) {
          const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c']
          return colors[params.dataIndex] || '#409eff'
        }
      },
      barWidth: '40%'
    },
    {
      name: '设计容量',
      type: 'bar',
      data: [100, 100, 100, 100],
      itemStyle: { color: '#ebeef5' },
      barWidth: '40%'
    }
  ]
}))

const detailData = computed(() => [
  { name: '北门公交站', waitTime: 8.2, loadRate: 0.87, queueCount: 98, addBusCount: 3, satisfaction: '良好' },
  { name: '南门教学楼', waitTime: 9.5, loadRate: 0.92, queueCount: 132, addBusCount: 5, satisfaction: '一般' },
  { name: '东苑宿舍区', waitTime: 5.1, loadRate: 0.71, queueCount: 56, addBusCount: 1,满意度: '优秀' },
  { name: '中心图书馆', waitTime: 7.3, loadRate: 0.78, queueCount: 78, addBusCount: 2, satisfaction: '良好' },
  { name: '综合体育馆', waitTime: 12.8, loadRate: 0.93, queueCount: 185, addBusCount: 8, satisfaction: '较差' }
])

const detailTrendOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  xAxis: {
    type: 'category',
    data: ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '17:00', '18:00']
  },
  yAxis: { type: 'value', name: '分钟' },
  series: [{
    type: 'line',
    data: [6.5, 8.2, 7.8, 6.2, 7.0, 8.5, 10.2, 12.8],
    smooth: true,
    areaStyle: { opacity: 0.3 }
  }]
}))

onMounted(() => {
  refreshData()
})

function refreshData() {
  ElMessage.success('数据已刷新')
}

function handleChartClick(params: any) {
  if (params.componentType === 'series') {
    const item = detailData.value.find((_, index) => index === params.dataIndex)
    if (item) {
      viewDetail(item)
    }
  }
}

function viewDetail(detail: any) {
  currentDetail.value = detail
  detailDialogVisible.value = true
}
</script>

<style scoped>
.analytics-page {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h1 {
  font-size: 24px;
  color: #303133;
  margin-bottom: 8px;
}

.subtitle {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.filter-bar {
  margin-bottom: 20px;
}

.metrics-row {
  margin-bottom: 20px;
}

.detail-content {
  padding: 10px 0;
}
</style>
