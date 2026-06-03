<template>
  <div class="diff-viewer">
    <div class="diff-header">
      <h4>{{ title }}</h4>
      <div class="view-toggle">
        <el-radio-group v-model="viewMode" size="small">
          <el-radio-button value="unified">统一视图</el-radio-button>
          <el-radio-button value="split">分栏视图</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <div class="diff-content" :class="viewMode">
      <div
        v-for="(change, index) in changes"
        :key="index"
        class="diff-line"
        :class="[change.type]"
      >
        <div class="line-number">
          <span class="old-line">{{ change.oldLine || '' }}</span>
          <span class="new-line">{{ change.newLine || '' }}</span>
        </div>
        <pre class="line-content"><code>{{ change.content }}</code></pre>
      </div>
    </div>

    <div class="diff-summary">
      <el-tag type="success" size="small">
        +{{ addedCount }} 新增
      </el-tag>
      <el-tag type="danger" size="small">
        -{{ removedCount }} 删除
      </el-tag>
      <el-tag type="info" size="small">
        ~{{ modifiedCount }} 修改
      </el-tag>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

export interface DiffChange {
  type: 'added' | 'removed' | 'modified' | 'unchanged'
  content: string
  oldLine?: number
  newLine?: number
}

const props = withDefaults(defineProps<{
  title: string
  changes: DiffChange[]
  viewMode?: 'unified' | 'split'
}>(), {
  viewMode: 'unified'
})

const viewMode = ref(props.viewMode)

const addedCount = computed(() =>
  props.changes.filter(c => c.type === 'added').length
)

const removedCount = computed(() =>
  props.changes.filter(c => c.type === 'removed').length
)

const modifiedCount = computed(() =>
  props.changes.filter(c => c.type === 'modified').length
)
</script>

<style scoped>
.diff-viewer {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.diff-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #fafafa;
  border-bottom: 1px solid #ebeef5;
}

.diff-header h4 {
  margin: 0;
  font-size: 15px;
  color: #303133;
}

.diff-content {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
  line-height: 1.6;
  max-height: 500px;
  overflow-y: auto;
}

.diff-line {
  display: flex;
  border-left: 3px solid transparent;
}

.diff-line.added {
  background: #f0f9eb;
  border-left-color: #67c23a;
}

.diff-line.removed {
  background: #fef0f0;
  border-left-color: #f56c6c;
}

.diff-line.modified {
  background: #fdf6ec;
  border-left-color: #e6a23c;
}

.line-number {
  display: flex;
  min-width: 120px;
  background: #fafafa;
  user-select: none;
  color: #c0c4cc;
  font-size: 12px;
  padding: 0 8px;
}

.line-number span {
  flex: 1;
  text-align: right;
  padding-right: 12px;
}

.line-content {
  flex: 1;
  margin: 0;
  padding: 2px 12px;
  white-space: pre-wrap;
  word-break: break-all;
  color: #303133;
}

.line-content code {
  background: none;
  padding: 0;
}

.diff-summary {
  display: flex;
  gap: 8px;
  padding: 12px 20px;
  background: #fafafa;
  border-top: 1px solid #ebeef5;
}
</style>
