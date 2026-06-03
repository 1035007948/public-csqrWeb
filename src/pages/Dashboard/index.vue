<template>
  <div class="dashboard-page">
    <div class="page-header">
      <h1>工作台总览</h1>
      <p class="subtitle">校园班车排队容量与临时加车交互复核工作台</p>
    </div>

    <el-row :gutter="16" class="metrics-row">
      <el-col :xs="24" :sm="12" :md="6">
        <MetricCard
          title="班车线路总数"
          :value="routeStore.totalRoutes"
          icon="Van"
          :trend="5.2"
          subtitle="较上月增长"
        />
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <MetricCard
          title="候车站点总数"
          :value="stationStore.totalStations"
          icon="Location"
          subtitle="当前运营中"
        />
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <MetricCard
          title="今日排队记录"
          :value="queueStore.totalRecords"
          icon="DataLine"
          :trend="-2.1"
          subtitle="平均候车时长"
        />
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <MetricCard
          title="待处理异常"
          :value="exceptionStore.openEvents"
          icon="Warning"
          tooltip="需要立即处理的异常事件"
        />
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top: 20px;">
      <el-col :xs="24" :lg="16">
        <ChartWidget
          title="24小时排队趋势图"
          :chart-option="queueTrendOption"
        />
      </el-col>
      <el-col :xs="24" :lg="8">
        <ChartWidget
          title="线路满载率分布"
          :chart-option="loadRateOption"
        />
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top: 20px;">
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover" class="recent-card">
          <template #header>
            <div class="card-header">
              <span>最近异常事件</span>
              <el-button text type="primary" @click="$router.push('/exceptions')">
                查看全部
              </el-button>
            </div>
          </template>
          <el-table :data="recentExceptions" size="small" stripe>
            <el-table-column prop="exceptionCode" label="编号" width="100" />
            <el-table-column prop="eventType" label="类型" width="120">
              <template #default="{ row }">
                <el-tag :type="getExceptionTypeTag(row.eventType)" size="small">
                  {{ getExceptionTypeName(row.eventType) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="severity" label="严重程度" width="90">
              <template #default="{ row }">
                <el-tag
                  :type="getSeverityTag(row.severity)"
                  size="small"
                  effect="dark"
                >
                  {{ getSeverityName(row.severity) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{ row }">
                <StatusBadge :status="row.status" size="small" />
              </template>
            </el-table-column>
            <el-table-column prop="assignee" label="处理人" />
          </el-table>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover" class="recent-card">
          <template #header>
            <div class="card-header">
              <span>最近加车申请</span>
              <el-button text type="primary" @click="$router.push('/temp-bus')">
                查看全部
              </el-button>
            </div>
          </template>
          <el-table :data="recentTempBuses" size="small" stripe>
            <el-table-column prop="tempBusCode" label="编号" width="110" />
            <el-table-column prop="originalRouteId" label="线路" width="80" />
            <el-table-column prop="priority" label="优先级" width="80">
              <template #default="{ row }">
                <el-tag
                  :type="getPriorityTag(row.priority)"
                  size="small"
                  effect="dark"
                >
                  {{ getPriorityName(row.priority) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="90">
              <template #default="{ row }">
                <StatusBadge :status="row.status" size="small" />
              </template>
            </el-table-column>
            <el-table-column prop="requestTime" label="申请时间" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <ShortcutHelp />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import MetricCard from '@/components/Common/MetricCard.vue'
import ChartWidget from '@/components/Common/ChartWidget.vue'
import StatusBadge from '@/components/Common/StatusBadge.vue'
import ShortcutHelp from '@/components/Common/ShortcutHelp.vue'
import { useBusRouteStore } from '@/stores/busRoute'
import { useStationStore } from '@/stores/station'
import { useQueueStore } from '@/stores/queue'
import { useTempBusStore } from '@/stores/tempBus'
import { useExceptionStore } from '@/stores/exception'

const routeStore = useBusRouteStore()
const stationStore = useStationStore()
const queueStore = useQueueStore()
const tempBusStore = useTempBusStore()
const exceptionStore = useExceptionStore()

const queueTrendOption = computed(() => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'cross' }
  },
  xAxis: {
    type: 'category',
    data: ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00',
           '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'],
    axisLabel: { rotate: 45 }
  },
  yAxis: {
    type: 'value',
    name: '人数'
  },
  series: [
    {
      name: '排队人数',
      type: 'line',
      data: [25, 65, 132, 95, 68, 72, 88, 75, 62, 58, 78, 145, 185, 92],
      smooth: true,
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ]
        }
      },
      lineStyle: { width: 3 }
    },
    {
      name: '容量上限',
      type: 'line',
      data: [150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150],
      lineStyle: { type: 'dashed', color: '#f56c6c' }
    }
  ]
}))

const loadRateOption = computed(() => ({
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c}% ({d}%)'
  },
  series: [{
    type: 'pie',
    radius: ['40%', '70%'],
    avoidLabelOverlap: false,
    itemStyle: {
      borderRadius: 10,
      borderColor: '#fff',
      borderWidth: 2
    },
    label: {
      show: true,
      formatter: '{b}\n{d}%'
    },
    data: [
      { value: 35, name: '正常 (≤70%)', itemStyle: { color: '#67c23a' } },
      { value: 30, name: '较高 (70-85%)', itemStyle: { color: '#e6a23c' } },
      { value: 25, name: '偏高 (85-95%)', itemStyle: { color: '#f56c6c' } },
      { value: 10, name: '超载 (>95%)', itemStyle: { color: '#e02020' } }
    ]
  }]
}))

const recentExceptions = computed(() => exceptionStore.events.slice(0, 5))
const recentTempBuses = computed(() => tempBusStore.records.slice(0, 5))

function getExceptionTypeTag(type: string): '' | 'success' | 'warning' | 'danger' | 'info' {
  const map: Record<string, any> = {
    over_capacity: 'danger',
    long_wait: 'warning',
    vehicle_breakdown: 'danger',
    schedule_delay: 'warning',
    data_inconsistency: 'info'
  }
  return map[type] || 'info'
}

function getExceptionTypeName(type: string): string {
  const map: Record<string, string> = {
    over_capacity: '超容量',
    long_wait: '长时间候车',
    vehicle_breakdown: '车辆故障',
    schedule_delay: '发车延误',
    data_inconsistency: '数据不一致'
  }
  return map[type] || type
}

function getSeverityTag(severity: string): '' | 'success' | 'warning' | 'danger' | 'info' {
  const map: Record<string, any> = {
    low: 'info',
    medium: 'warning',
    high: 'danger',
    critical: 'danger'
  }
  return map[severity] || 'info'
}

function getSeverityName(severity: string): string {
  const map: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '紧急'
  }
  return map[severity] || severity
}

function getPriorityTag(priority: string): '' | 'success' | 'warning' | 'danger' | 'info' {
  const map: Record<string, any> = {
    low: 'info',
    medium: '',
    high: 'warning',
    urgent: 'danger'
  }
  return map[priority] || ''
}

function getPriorityName(priority: string): string {
  const map: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    urgent: '紧急'
  }
  return map[priority] || priority
}

onMounted(async () => {
  await Promise.all([
    routeStore.fetchRoutes(),
    stationStore.fetchStations(),
    queueStore.fetchRecords(),
    tempBusStore.fetchRecords(),
    exceptionStore.fetchEvents()
  ])
})
</script>

<style scoped>
.dashboard-page {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h1 {
  font-size: 28px;
  color: #303133;
  margin-bottom: 8px;
}

.subtitle {
  font-size: 14px;
  color: #909399;
}

.metrics-row {
  margin-bottom: 0;
}

.recent-card {
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
