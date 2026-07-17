## Context

`generateText`（`src/utils/textGenerator.ts:28-45`）从 5 个标题模板与 5 个卖点模板填充商品字段后，分别做长度过滤与 `slice` 截断返回。当前 `titles` 链为：

```
.map(fillTemplate)
.filter(t => t.length >= 10 && t.length <= 30)
.slice(0, 5)
```

`fillTemplate` 对空字段替换为空串并执行 `.replace(/\s+/g, ' ').trim()`，导致不同模板在 `brand`/`color`/`material`/`size`/`targetAudience` 等为空时坍缩为同一字符串，最终 `titles` 出现重复项。约束：函数为纯函数、无副作用；真正下游消费者为 `TextEditor.tsx`（非 `imageComposer`，后者有独立的标题拼接逻辑）；`n ≤ 5`，性能非瓶颈。

## Goals / Non-Goals

**Goals:**
- 在 `titles` 链中去除重复标题，保留首次出现顺序。
- 去重作用于「通过长度过滤」的候选集，确保 `slice(0,5)` 的 5 个配额不浪费在重复项上。
- 保持函数签名、返回类型、长度区间、数量上限、卖点逻辑与模板本身不变。

**Non-Goals:**
- 不新增更多标题模板以「补满」去重后不足 5 条的情形（去重后可能少于 5 条，属预期行为）。
- 不对卖点 `sellingPoints` 做去重（当前未报告该缺陷）。
- 不引入大小写折叠、同义词归并等「近似去重」——仅做精确字符串相等去重。
- 不修复 `TextEditor.tsx` 的 `selectedTitle` 越界陈旧 state（去重使 titles 缩短会放大该既有 UX bug）；另起 change 处理。

## Decisions

### 决策 1：去重位置—— 长度过滤之后、`slice` 之前

在 `.filter(长度)` 与 `.slice(0,5)` 之间插入去重。

- **理由**：长度过滤先剔除无效项，去重作用于「将真正进入候选集」的标题，语义清晰；`slice` 在去重后执行，保证 5 个配额优先分配给互异标题。
- **备选 A：去重放在长度过滤之前**。若两模板均产出同一过短字符串，先去重再过滤与先过滤再去重结果一致（过短项终被剔除），但前者对将被丢弃的项多做一次比较，无收益；故不选。
- **备选 B：去重放在 `slice` 之后**。在当前 5 模板下与 before-slice 结果等价（`.slice(0,5)` 对 ≤5 项恒等）；选 before-slice 是为兼容未来模板扩容（>5 时 after-slice 会先截断再丢重复，可能让重复占满配额）且语义清晰。否决 after-slice。

### 决策 2：去重机制 —— `arr.indexOf(t) === i` 过滤

采用 `.filter((t, i, arr) => arr.indexOf(t) === i)`。

- **理由**：与现有 `.map/.filter/.slice` 函数式链风格一致；天然保留首次出现顺序；`n ≤ 5` 时 `O(n²)` 可忽略。
- **备选：`[...new Set(arr)]`**。`Set` 按 ES2015+ 保留插入序，等价可行；但脱离现有链式风格、需引入中间变量，故不选。
- **决断依据**：`fillTemplate` 已对每项执行 `\s+ -> ' '` 与 `trim`，空白归一完成，故精确相等即可识别「同源坍缩」的重复项，无需额外规范化。

### 决策 3：精确字符串相等，不做大小写/语义折叠

- **理由**：标题含中文与大小写敏感的品牌名；`【爆款推荐】Foo` 与 `【爆款推荐】foo` 应视为不同标题。仅当字符串完全一致时判定为重复，符合「模板坍缩致同值」的真实缺陷场景。

## Risks / Trade-offs

- **[风险] 去重后标题数 < 5**：当多个模板坍缩为同一有效字符串时，返回标题数可能少于 5。-> **缓解**：属正确行为（1 条唯一优于 5 条重复）；真正下游消费者 `TextEditor.tsx` 按 `titles` 数组渲染，长度缩短时自适应渲染。Non-Goal 已声明不补模板。
- **[风险] 去重后标题数 = 0**：当 `name` 极短且其他字段全空、5 模板填充后均不达 10 字符时，`titles` 返回 `[]`。-> **缓解**：此为既有 length filter 行为，去重不引入新失败；`TextEditor.tsx` 已对 `titles.length===0` 做空值处理。
- **[已知下游边界] `TextEditor.tsx` selectedTitle 越界**：`TextEditor.tsx` 的 `selectedTitle` 选中项在 `titles` prop 缩短时不重置，若用户先选第 5 条、product 变更触发去重使 titles 缩到 3 条，`titles[4]` 变 `undefined`，Select 越界、TextArea 显示陈旧标题。去重使标题缩短更频繁会放大此既有 UX bug。-> **处置**：本 change 不修（Non-Goal），另起 change 修 `selectedTitle` 重置逻辑。
- **[风险] `indexOf` 对 `NaN`/对象等的语义**：标题恒为字符串，不存在该问题。-> 无需处理。
- **[权衡] 性能 `O(n²)`**：`n ≤ 5`，可忽略；换取代码简洁与风格一致。

## 测试方案（TDD 可测性设计）

### 可测性
去重内联在 `generateText` 黑盒，测试无法注入重复候选（M5-4 mutation 已证：去掉去重测试仍绿 = 无效测试）。**提取导出函数 `deduplicateStrings(items: string[]): string[]`**，直接喂重复数组测。收敛为 `string[]`（非泛型），因标题恒为字符串，Risks 段「NaN/对象不存在该问题」成立。

### 场景（deduplicateStrings 单元测试）
- 正常去重：`['A','B','A','C']` -> `['A','B','C']`，保留首次出现顺序
- 全相同：`['X','X','X']` -> `['X']`
- 无重复：`['A','B','C']` -> `['A','B','C']` 不变
- 空数组：`[]` -> `[]`
- 单元素：`['A']` -> `['A']`
- 输入不变性：调用后原数组不被修改

### generateText 集成测试（既有行为）
- 各字段非空：titles 无重复 + 每条长度 10-30 + 至多 5
- 空字段：不抛错 + 长度约束 + 无重复
- 全空（含 name）：不抛错 + 可能空数组

### mutation 计划
把 `deduplicateStrings` 内的 `.filter((t,i,arr)=>arr.indexOf(t)===i)` 改为直接 `return items`（去重失效）。此时「正常去重」「全相同」转红（重复没去掉）；「无重复」「空数组」「单元素」仍绿（返回值恰好不变）。mutation 检出依赖前两条用例。

## Migration Plan

- 纯逻辑新增，无数据/接口/依赖迁移；函数签名与返回类型不变，向后兼容。
- 部署即生效，无需灰度；回滚仅需移除新增的 `.filter` 一行。

## Open Questions

无。若后续 `sellingPoints` 报同类缺陷，可另起 change 复用同一去重模式。
