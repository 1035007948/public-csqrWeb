<template>
  <div class="evidence-timeline">
    <el-timeline>
      <el-timeline-item
        v-for="(item, index) in items"
        :key="index"
        :timestamp="item.timestamp"
        :type="getTimelineType(item.type)"
        :hollow="item.hollow"
        placement="top"
      >
        <div class="timeline-content">
          <div class="timeline-title">{{ item.title }}</div>
          <div class="timeline-description">{{ item.description }}</div>
          <div v-if="item.evidence" class="timeline-evidence">
            <el-tag size="small" type="info">证据</el-tag>
            <span class="evidence-text">{{ item.evidence }}</span>
          </div>
          <div v-if="item.operator" class="timeline-operator">
            操作人：{{ item.operator }}
          </div>
        </div>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'

export interface TimelineItem {
  timestamp: string
  title: string
  description: string
  type?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  evidence?: string
  operator?: string
  hollow?: boolean
}

defineProps({
  items: {
    type: Array as PropType<TimelineItem[]>,
    required: true
  }
})

function getTimelineType(type?: string) {
  const typeMap: Record<string, any> = {
    primary: 'primary',
    success: 'success',
    warning: 'warning',
    danger: 'danger',
    info: 'info'
  }
  return typeMap[type || ''] || undefined
}
</script>

<style scoped>
.evidence-timeline {
  padding: 16px 0;
}

.timeline-content {
  background: #fafafa;
  padding: 12px 16px;
  border-radius: 4px;
  border-left: 3px solid #409eff;
}

.timeline-title {
  font-weight: 600;
  color: #303133;
  margin-bottom: 6px;
  font-size: 14px;
}

.timeline-description {
  color: #606266;
  font-size: 13px;
  line-height: 1.5;
  margin-bottom: 8px;
}

.timeline-evidence {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}

.evidence-text {
  color: #909399;
  font-size: 12px;
}

.timeline-operator {
  margin-top: 8px;
  font-size: 12px;
  color: #c0c4cc;
}
</style>
