<template>
  <div class="chart-widget">
    <div class="chart-header" v-if="title">
      <h3>{{ title }}</h3>
      <div class="header-actions">
        <slot name="actions" />
        <el-dropdown trigger="click" @command="handleExport">
          <el-button text size="small">
            导出
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="png">导出PNG</el-dropdown-item>
              <el-dropdown-item command="csv">导出CSV数据</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <div class="chart-container" ref="chartContainer">
      <v-chart
        :option="chartOption"
        :autoresize="true"
        :loading="loading"
        @click="handleChartClick"
      />
    </div>

    <div class="chart-footer" v-if="showLegend && legendData?.length">
      <div
        v-for="item in legendData"
        :key="item.name"
        class="legend-item"
        @click="handleLegendClick(item)"
      >
        <span class="legend-color" :style="{ background: item.color }"></span>
        <span class="legend-name">{{ item.name }}</span>
        <span class="legend-value">{{ item.value }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart, PieChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DatasetComponent
} from 'echarts/components'
import { ArrowDown } from '@element-plus/icons-vue'

use([
  CanvasRenderer,
  LineChart,
  BarChart,
  PieChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DatasetComponent
])

defineProps<{
  title?: string
  chartOption: any
  loading?: boolean
  showLegend?: boolean
  legendData?: Array<{ name: string; value: string; color: string }>
}>()

const emit = defineEmits<{
  'chart-click': [params: any]
  'legend-click': [item: any]
  'export': [format: string]
}>()

const chartContainer = ref<HTMLDivElement>()

function handleChartClick(params: any) {
  emit('chart-click', params)
}

function handleLegendClick(item: any) {
  emit('legend-click', item)
}

function handleExport(format: string) {
  if (format === 'png' && chartContainer.value) {
    const canvas = chartContainer.value.querySelector('canvas')
    if (canvas) {
      const url = canvas.toDataURL('image/png')
      const link = document.createElement('a')
      link.download = `${Date.now()}.png`
      link.href = url
      link.click()
    }
  }

  emit('export', format)
}
</script>

<style scoped>
.chart-widget {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.chart-header h3 {
  margin: 0;
  font-size: 16px;
  color: #303133;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chart-container {
  width: 100%;
  min-height: 300px;
}

.chart-footer {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 13px;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.legend-name {
  color: #606266;
}

.legend-value {
  color: #303133;
  font-weight: 500;
}
</style>
