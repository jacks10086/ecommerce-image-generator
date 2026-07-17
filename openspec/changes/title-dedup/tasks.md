# Implementation Tasks — title-dedup

> 模型分工（遵循 `~/.claude/AGENTS.md`）：
> - **executor（便宜模型）**：执行「src 实现」与「验证」分组，**永不碰 tests/**。
> - **贵模型**：执行「测试」分组（写测试代码），并裁定测试红绿。

## 1. src 实现（owner: executor）

- [ ] 1.1 在 `src/utils/textGenerator.ts` 的 `generateText` 函数中，于 `titles` 链的 `.filter(t => t.length >= 10 && t.length <= 30)` 之后、`.slice(0, 5)` 之前，新增去重步骤 `.filter((t, i, arr) => arr.indexOf(t) === i)`，保持首次出现顺序。
- [ ] 1.2 确认 `sellingPoints` 链与模板常量、`fillTemplate`、`validateTitle`、`validateSellingPoint` 均未被改动。
- [ ] 1.3 自检：`pnpm test:run` 通过类型检查（vitest 编译无误），无运行时异常。

## 2. 测试（owner: 贵模型；executor 禁止修改）

- [ ] 2.1 新建 `src/utils/textGenerator.test.ts`，使用 vitest，覆盖 `generateText` 的 `titles` 行为。
- [ ] 2.2 场景「无重复时保持不变」：构造各字段均非空的 `product`，断言返回 `titles` 含全部互异标题且顺序正确。
- [ ] 2.3 场景「空字段致多模板坍缩为同值」：构造 `brand`/`color`/`material`/`size`/`targetAudience` 为空、且使多模板产出相同有效长度字符串的 `product`，断言重复项仅出现一次且保留首次位置。
- [ ] 2.4 场景「全空极端」：构造 `brand`/`color`/`material`/`size`/`targetAudience`/`category` 均为空串、`name` 为非空有效值（如 '测试商品'）的 `product`，断言不抛错；返回 `titles` 中每项满足长度 10-30、无重复。
- [ ] 2.4b 边界「name 也为空串」：构造所有字段（含 `name`）均为空串的 `product`，断言不抛错（`fillTemplate` 对 `name` 为空串正常 replace，注意 `undefined` 与 `''` 行为不同）；`titles` 可能为空数组。
- [ ] 2.5 场景「去重先于数量截断」：构造使去重前候选数 ≥ 5 且含重复的 `product`，断言 `titles` 长度 ≤ 5 且无重复（重复未占配额）。
- [ ] 2.6 mutation check：临时移除去重 `.filter`（仅本步骤），确认上述去重场景测试转红；还原后转绿，证明测试有效。

## 3. 验证（owner: executor）

- [ ] 3.1 执行 `pnpm test:run`，红绿结果全部记录到 `openspec/changes/title-dedup/execution-log.md`（不因单红中断，不自行改 tests 让红变绿）。
- [ ] 3.2 将测试报告交付贵模型裁定：区分「code bug」与「贵模型 tests 缺陷」。
- [ ] 3.3 code-reviewer（官方插件）审 `src/utils/textGenerator.ts` 变更，confidence ≥ 80 通过。
- [ ] 3.4 人验收：查看测试证据 + 审核结果，确认「改坏别处的风险被消除」后提交。
