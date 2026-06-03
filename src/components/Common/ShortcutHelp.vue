<template>
  <div class="shortcut-help">
    <el-collapse>
      <el-collapse-item title="⌨️ 快捷键帮助" name="shortcuts">
        <div class="help-content">
          <h4>全局快捷键</h4>
          <div class="shortcut-list">
            <div class="shortcut-item" v-for="item in globalShortcuts" :key="item.keys">
              <kbd>{{ item.keys }}</kbd>
              <span>{{ item.description }}</span>
            </div>
          </div>

          <el-divider />

          <h4>导航快捷键</h4>
          <div class="shortcut-list">
            <div class="shortcut-item" v-for="item in navShortcuts" :key="item.keys">
              <kbd>{{ item.keys }}</kbd>
              <span>{{ item.description }}</span>
            </div>
          </div>

          <el-divider />

          <h4>操作提示</h4>
          <ul class="tips-list">
            <li>使用 <kbd>Ctrl+K</kbd> 快速打开命令面板</li>
            <li>在表格中点击行可查看详细信息</li>
            <li>支持批量选择和批量操作</li>
            <li>所有数据自动保存到浏览器本地存储</li>
            <li>建议定期使用数据备份功能</li>
          </ul>
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script setup lang="ts">
const globalShortcuts = [
  { keys: 'Ctrl + K', description: '打开命令面板' },
  { keys: 'Esc', description: '关闭弹窗/对话框' },
  { keys: 'Enter', description: '确认当前操作' }
]

const navShortcuts = [
  { keys: 'G D', description: '跳转到工作台总览' },
  { keys: 'G R', description: '跳转到线路管理' },
  { keys: 'G S', description: '跳转到站点管理' },
  { keys: 'G Q', description: '跳转到排队预测' },
  { keys: 'G T', description: '跳转到临时加车' },
  { keys: 'G E', description: '跳转到异常队列' },
  { keys: 'G A', description: '跳转到数据分析' },
  { keys: 'G M', description: '跳转到数据管理' }
]
</script>

<style scoped>
.shortcut-help {
  margin-top: 20px;
}

.help-content h4 {
  font-size: 15px;
  color: #303133;
  margin-bottom: 12px;
}

.shortcut-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.shortcut-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.shortcut-item kbd {
  min-width: 80px;
  padding: 4px 8px;
  background: #f5f7fa;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-family: monospace;
  font-size: 13px;
  text-align: center;
  color: #303133;
}

.shortcut-item span {
  color: #606266;
  font-size: 14px;
}

.tips-list {
  margin: 0;
  padding-left: 20px;
  color: #606266;
  line-height: 2;
}

.tips-list kbd {
  padding: 2px 6px;
  background: #f5f7fa;
  border: 1px solid #dcdfe6;
  border-radius: 3px;
  font-family: monospace;
  font-size: 12px;
}
</style>
