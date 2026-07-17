## 执行报告

### 已完成任务
- 提取 `deduplicateStrings` 为独立导出函数（`src/utils/textGenerator.ts:28-30`）
- `generateText` 改为调用 `deduplicateStrings`，行为不变（`src/utils/textGenerator.ts:39`）
- `sellingPoints` 链、模板常量、`fillTemplate`、`validateTitle`、`validateSellingPoint` 均未改动
- 执行 `pnpm test:run`：全部通过，无编译错误

### 改动文件
- `src/utils/textGenerator.ts`

| 位置 | 改动 |
|------|------|
| 第 26-30 行 | **新增** `export function deduplicateStrings(items: string[]): string[]` — 字符串数组去重，保留首次出现顺序 |
| 第 39 行 | `generateText` 中内联 `.filter((t,i,arr)...)` 改为调用 `deduplicateStrings(...)` |

### 行为保全
- 去重逻辑不变：`arr.indexOf(t) === i`，精确相等，保留首次出现顺序
- 去重位置不变：长度过滤之后、`slice(0,5)` 之前
- `generateText` 函数签名与返回类型不变
- 现有 8 个测试全部通过，证明行为一致

## 测试结果

- 命令：`pnpm test:run`（vitest run）
- 状态：全部通过
- 总数：1 test file，8 tests
- PASS：8，FAIL：0

## 设计疑问
无。严格遵循原有去重逻辑，仅提取为可导出函数以提升可测性。