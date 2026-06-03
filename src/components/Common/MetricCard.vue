<template>
  <div class="metric-card" :class="{ clickable: !!onClick }" @click="onClick?.()">
    <div class="metric-header">
      <span class="metric-title">{{ title }}</span>
      <el-tooltip v-if="tooltip" :content="tooltip" placement="top">
        <el-icon class="info-icon"><InfoFilled /></el-icon>
      </el-tooltip>
    </div>

    <div class="metric-content">
      <span class="metric-value" :class="{ trend: trend !== undefined }">
        {{ formattedValue }}
      </span>
      <span v-if="trend !== undefined" class="metric-trend" :class="trend >= 0 ? 'up' : 'down'">
        <el-icon><component :is="trend >= 0 ? 'Top' : 'Bottom'" /></el-icon>
        {{ Math.abs(trend) }}%
      </span>
    </div>

    <div v-if="subtitle" class="metric-subtitle">{{ subtitle }}</div>

    <div v-if="icon" class="metric-icon">
      <el-icon :size="32"><component :is="icon" /></el-icon>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { InfoFilled } from '@element-plus/icons-vue'

const props = withDefaults(defineProps<{
  title: string
  value: number | string
  icon?: string
  tooltip?: string
  subtitle?: string
  trend?: number
  format?: 'number' | 'percent' | 'raw'
  onClick?: () => void
}>(), {
  format: 'number'
})

const formattedValue = computed(() => {
  if (typeof props.value === 'string') return props.value

  switch (props.format) {
    case 'percent':
      return `${props.value}%`
    case 'raw':
      return props.value.toString()
    case 'number':
    default:
      return props.value.toLocaleString()
  }
})
</script>

<style scoped>
.metric-card {
  position: relative;
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.metric-card.clickable {
  cursor: pointer;
}

.metric-card.clickable:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.metric-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 12px;
}

.metric-title {
  font-size: 14px;
  color: #909399;
  font-weight: 500;
}

.info-icon {
  color: #c0c4cc;
  cursor: help;
}

.metric-content {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.metric-value {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}

.metric-value.trend {
  font-size: 24px;
}

.metric-trend {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 13px;
  font-weight: 500;
  padding: 2px 6px;
  border-radius: 4px;
}

.metric-trend.up {
  color: #67c23a;
  background: #f0f9eb;
}

.metric-trend.down {
  color: #f56c6c;
  background: #fef0f0;
}

.metric-subtitle {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.metric-icon {
  position: absolute;
  top: 20px;
  right: 20px;
  opacity: 0.15;
  color: #409eff;
}
</style>
