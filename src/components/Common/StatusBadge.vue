<template>
  <div class="status-badge" :class="[`status-${status}`, size]">
    <span class="dot"></span>
    <span class="text">{{ statusText }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { StatusType } from '@/types'

const props = withDefaults(defineProps<{
  status: StatusType
  size?: 'default' | 'small'
}>(), {
  size: 'default'
})

const statusText = computed(() => {
  const texts: Record<StatusType, string> = {
    draft: '草稿',
    pending_review: '待复核',
    pending_supplement: '待补充',
    confirmed: '已确认',
    archived: '已归档',
    rejected: '已驳回'
  }
  return texts[props.status] || props.status
})
</script>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 500;
}

.status-badge.small {
  padding: 2px 8px;
  font-size: 12px;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.status-draft {
  background: #f4f4f5;
  color: #909399;
}
.status-draft .dot {
  background: #909399;
}

.status-pending_review {
  background: #fdf6ec;
  color: #e6a23c;
}
.status-pending_review .dot {
  background: #e6a23c;
}

.status-pending_supplement {
  background: #fef0f0;
  color: #f56c6c;
}
.status-pending_supplement .dot {
  background: #f56c6c;
}

.status-confirmed {
  background: #f0f9eb;
  color: #67c23a;
}
.status-confirmed .dot {
  background: #67c23a;
}

.status-archived {
  background: #ecf5ff;
  color: #409eff;
}
.status-archived .dot {
  background: #409eff;
}

.status-rejected {
  background: #fef0f0;
  color: #f56c6c;
}
.status-rejected .dot {
  background: #f56c6c;
}
</style>
