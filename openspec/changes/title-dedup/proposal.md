## Why

`generateText` 的 titles 生成链（`src/utils/textGenerator.ts:32-36`）从 5 个标题模板填充后，仅做长度过滤与 `slice(0,5)`，未去重。当 `product` 的 `brand`/`color`/`material`/`size` 等字段为空时，`fillTemplate` 将占位符替换为空串并 trim，导致不同模板坍缩为同一字符串，最终返回的 `titles` 出现重复项。重复标题既降低生成的图文质量，也浪费 5 个标题的配额（有效标题不足 5 条）。现在修复，因为该缺陷已在实际使用中暴露。

## What Changes

- 在 `generateText` 的 `titles` 生成链中，于长度过滤（`.filter(t => t.length >= 10 && t.length <= 30)`）之后、`.slice(0, 5)` 之前，新增按首次出现顺序去重的步骤。
- 去重采用基于 `arr.indexOf(t) === i` 的过滤，保留首个出现的标题字符串，剔除后续相同项。
- 不改变标题长度区间、最大数量上限、卖点（`sellingPoints`）逻辑，以及模板本身。

## Capabilities

### New Capabilities

- `text-generation`: 从商品数据通过模板生成标题与卖点文案的契约（含长度校验、去重、数量上限）。

### Modified Capabilities

<!-- 无既有 capability，故无修改项。 -->

## Impact

- **代码**：`src/utils/textGenerator.ts`，`generateText` 的 titles 生成链（32-36 行），仅新增一个 `.filter` 去重步骤。
- **API / 依赖**：无变更，函数签名与返回类型不变。
- **测试**：需新增/补充测试覆盖去重路径（正常无重复、`brand` 等空字段致多模板同值、全空极端情形），并保证 mutation（去掉去重步骤）时测试转红。
- **下游**：真正消费 `generateText.titles` 的组件是 `TextEditor.tsx`（非 `imageComposer`，后者有独立的标题拼接逻辑），将获得无重复标题，行为更稳定。
