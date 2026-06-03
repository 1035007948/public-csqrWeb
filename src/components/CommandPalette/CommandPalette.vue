<template>
  <div class="command-palette-overlay" @click.self="$emit('close')">
    <div class="command-palette">
      <div class="search-input">
        <el-icon class="search-icon"><Search /></el-icon>
        <input
          ref="inputRef"
          v-model="searchQuery"
          type="text"
          placeholder="输入命令搜索... (Ctrl+K)"
          autofocus
          @input="handleSearch"
          @keydown.enter="handleEnter"
          @keydown.down="handleNavigate(1)"
          @keydown.up="handleNavigate(-1)"
          @keydown.escape="$emit('close')"
        />
        <span class="shortcut-hint">ESC</span>
      </div>

      <div class="command-list" v-if="filteredCommands.length > 0">
        <div
          v-for="(command, index) in filteredCommands"
          :key="command.id"
          class="command-item"
          :class="{ active: index === activeIndex }"
          @click="executeCommand(command)"
          @mouseenter="activeIndex = index"
        >
          <div class="command-icon">
            <el-icon><component :is="command.icon" /></el-icon>
          </div>
          <div class="command-info">
            <div class="command-title">{{ command.title }}</div>
            <div class="command-description">{{ command.description }}</div>
          </div>
          <div class="command-shortcut" v-if="command.shortcut">
            {{ command.shortcut }}
          </div>
        </div>
      </div>

      <div class="empty-state" v-else-if="searchQuery">
        <p>未找到匹配的命令</p>
      </div>

      <div class="recent-actions">
        <h4>最近操作</h4>
        <div
          v-for="action in recentActions.slice(0, 5)"
          :key="action.id"
          class="recent-item"
          @click="handleRecentAction(action)"
        >
          <span class="action-type">{{ action.type }}</span>
          <span class="action-desc">{{ action.description }}</span>
        </div>
      </div>

      <div class="footer-hints">
        <span><kbd>↑↓</kbd> 导航</span>
        <span><kbd>Enter</kbd> 执行</span>
        <span><kbd>Esc</kbd> 关闭</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { Search } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import {
  Van,
  Location,
  DataLine,
  Warning,
  TrendCharts,
  Upload,
  Setting,
  Document,
  Plus,
  Refresh
} from '@element-plus/icons-vue'

const props = defineProps<{
  recentActions: Array<{
    id: string
    type: string
    description: string
    timestamp: string
  }>
}>()

const emit = defineEmits<{
  'close': []
  'execute': [commandId: string]
}>()

const router = useRouter()
const appStore = useAppStore()
const inputRef = ref<HTMLInputElement>()
const searchQuery = ref('')
const activeIndex = ref(0)

const commands = [
  { id: 'nav-dashboard', title: '工作台总览', description: '查看整体运营数据概览', icon: 'TrendCharts', shortcut: 'G D', action: () => router.push('/dashboard') },
  { id: 'nav-routes', title: '班车线路管理', description: '管理和配置所有班车线路', icon: 'Van', shortcut: 'G R', action: () => router.push('/routes') },
  { id: 'nav-stations', title: '候车站点管理', description: '管理所有候车站点信息', icon: 'Location', shortcut: 'G S', action: () => router.push('/stations') },
  { id: 'nav-queue', title: '排队预测工作区', description: '预测和监控站点排队情况', icon: 'DataLine', shortcut: 'G Q', action: () => router.push('/queue-prediction') },
  { id: 'nav-tempbus', title: '临时加车规则沙盒', description: '模拟和管理临时加车方案', icon: 'Plus', shortcut: 'G T', action: () => router.push('/temp-bus') },
  { id: 'nav-exceptions', title: '异常分诊队列', description: '查看和处理异常事件', icon: 'Warning', shortcut: 'G E', action: () => router.push('/exceptions') },
  { id: 'nav-analytics', title: '数据分析面板', description: '查看统计图表和分析报告', icon: 'TrendCharts', shortcut: 'G A', action: () => router.push('/analytics') },
  { id: 'nav-data', title: '数据管理', description: '导入导出和数据备份', icon: 'Upload', shortcut: 'G M', action: () => router.push('/data-management') },
  { id: 'export-json', title: '导出JSON数据', description: '将当前数据导出为JSON格式', icon: 'Document', shortcut: '', action: () => emit('execute', 'export-json') },
  { id: 'reset-data', title: '重置数据', description: '清空所有本地数据并重新初始化', icon: 'Refresh', shortcut: '', action: () => emit('execute', 'reset-data') }
]

const filteredCommands = computed(() => {
  if (!searchQuery.value) return commands

  const query = searchQuery.value.toLowerCase()
  return commands.filter(cmd =>
    cmd.title.toLowerCase().includes(query) ||
    cmd.description.toLowerCase().includes(query)
  )
})

const recentActions = computed(() => appStore.recentOperations)

onMounted(async () => {
  await nextTick()
  inputRef.value?.focus()
})

function handleSearch() {
  activeIndex.value = 0
}

function handleEnter() {
  if (filteredCommands.value[activeIndex.value]) {
    executeCommand(filteredCommands.value[activeIndex.value])
  }
}

function handleNavigate(direction: number) {
  const newIndex = activeIndex.value + direction
  if (newIndex >= 0 && newIndex < filteredCommands.value.length) {
    activeIndex.value = newIndex
  }
}

function executeCommand(command: typeof commands[0]) {
  command.action()
  appStore.addOperation({
    type: '命令执行',
    description: `执行了：${command.title}`
  })
  emit('close')
}

function handleRecentAction(action: typeof recentActions.value[0]) {
  console.log('Recent action:', action)
  emit('close')
}
</script>

<style scoped>
.command-palette-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 9999;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 15vh;
}

.command-palette {
  width: 600px;
  max-height: 70vh;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.search-input {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #ebeef5;
  gap: 12px;
}

.search-icon {
  color: #c0c4cc;
  font-size: 18px;
}

.search-input input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 15px;
  color: #303133;
}

.search-input input::placeholder {
  color: #c0c4cc;
}

.shortcut-hint {
  font-size: 11px;
  color: #909399;
  background: #f4f4f5;
  padding: 2px 6px;
  border-radius: 3px;
}

.command-list {
  overflow-y: auto;
  flex: 1;
  max-height: 400px;
}

.command-item {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  gap: 12px;
}

.command-item:hover,
.command-item.active {
  background: #ecf5ff;
}

.command-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #ecf5ff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #409eff;
  font-size: 18px;
}

.command-info {
  flex: 1;
}

.command-title {
  font-weight: 500;
  color: #303133;
  margin-bottom: 2px;
  font-size: 14px;
}

.command-description {
  font-size: 12px;
  color: #909399;
}

.command-shortcut {
  font-size: 11px;
  color: #c0c4cc;
  background: #f4f4f5;
  padding: 2px 6px;
  border-radius: 3px;
}

.recent-actions {
  padding: 16px 20px;
  border-top: 1px solid #ebeef5;
}

.recent-actions h4 {
  font-size: 13px;
  color: #909399;
  margin-bottom: 10px;
}

.recent-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  cursor: pointer;
  font-size: 13px;
}

.action-type {
  color: #409eff;
  font-weight: 500;
}

.action-desc {
  color: #606266;
}

.footer-hints {
  display: flex;
  justify-content: center;
  gap: 20px;
  padding: 12px;
  background: #fafafa;
  font-size: 12px;
  color: #909399;
}

.footer-hints kbd {
  background: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 3px;
  padding: 1px 5px;
  font-family: inherit;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #909399;
}
</style>
