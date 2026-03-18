# 基于AI的通用数据审核工具 - 设计文档

## 1. 项目概述

**项目名称**: AI Data Auditor  
**项目类型**: Web应用 (Next.js)  
**核心功能**: 用户上传Excel文件，选择表头列作为审核数据，通过自定义AI prompt逐行审核数据合规性  
**目标用户**: 需要对Excel数据进行批量合规审核的企业用户

---

## 2. 技术栈

| 类别 | 技术选型 |
|------|----------|
| 框架 | Next.js 14 (App Router) |
| 语言 | TypeScript |
| 样式 | Tailwind CSS |
| UI组件 | shadcn/ui |
| Excel处理 | xlsx |
| 状态管理 | React useState/useReducer |

---

## 3. 页面结构

```
/                    首页（上传Excel）
/columns             选择审核列
/rules               编写审核规则
/settings            配置参数
/review              审核进度与结果
```

---

## 4. 详细功能设计

### 4.1 首页 - 文件上传

- **上传区域**: 大型拖拽/点击上传区域
- **支持格式**: .xlsx, .xls
- **交互**: 拖拽文件或点击选择文件
- **验证**: 文件大小限制、格式校验
- **下一步**: 解析Excel表头，跳转到列选择页

### 4.2 列选择页

- **表头展示**: 显示所有列名，checkbox多选
- **数据预览**: 展示前5行数据样例
- **必填提示**: 至少选择一列
- **下一步**: 跳转到规则配置页

### 4.3 规则配置页

- **系统prompt**: 大文本框，用户输入审核规则
- **默认模板**:
  ```
  请审核以下数据是否符合要求，判断每一行是否合规。
  合规返回：PASS
  不合规返回：FAIL + 原因
  ```
- **保存功能**: 可保存规则到localStorage
- **下一步**: 跳转到参数设置页

### 4.4 参数设置页

| 参数 | 类型 | 默认值 | 范围 |
|------|------|--------|------|
| Base URL | 输入框 | https://api.openai.com/v1 | 可自定义 |
| API Key | 输入框 | - | 必填 |
| 并发数 | 下拉选择 | 5 | 1/3/5/10/20 |
| 失败重试次数 | 下拉选择 | 3 | 0-5 |
| 请求间隔 | 滑块 | 500ms | 0-5000ms |

- **保存**: API Key和Base URL保存到localStorage

### 4.5 审核结果页

- **进度显示**: 进度条 + 统计卡片（总数/通过/失败）
- **结果表格**: 实时更新，列包括：行号、审核结果、原因
- **下载功能**: 导出带"审核结果"列的新Excel文件

---

## 5. API设计

### 审核接口

```typescript
POST /api/review

Request:
{
  apiKey: string,
  baseUrl: string,
  model: string,
  columns: string[],
  data: Record<string, any>[],
  prompt: string,
  concurrency: number,
  retry: number,
  interval: number
}

Response (流式):
{
  status: 'processing' | 'completed' | 'error',
  progress: number,
  results: Array<{
    row: number,
    result: 'PASS' | 'FAIL',
    reason: string
  }>
}
```

---

## 6. 审核逻辑

1. 读取Excel选中的列数据
2. 构造prompt，将选中列的值拼接为待审核数据
3. 按并发数调用AI API，间隔发送请求
4. 失败时按重试次数自动重试
5. 流式返回结果，前端实时更新表格

---

## 7. UI/UX设计

### 风格
- 现代轻盈（SaaS产品风格）
- shadcn/ui组件
- 简洁的卡片式布局
- 进度可视化

### 色彩
- 主色: 蓝色系
- 成功: 绿色
- 失败: 红色
- 警告: 黄色

---

## 8. 验收标准

- [ ] 可上传Excel文件并解析
- [ ] 可选择表头列
- [ ] 可自定义审核prompt
- [ ] 可配置Base URL、API Key、并发数、重试次数、请求间隔
- [ ] 实时显示审核进度
- [ ] 表格显示每行审核结果
- [ ] 可下载带审核结果的Excel文件
