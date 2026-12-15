<p align="center">
  <img alt="Mason UI Logo" src="../assets/mason-logo.png" width="108" height="108" />
</p>

# Mason UI（石匠 UI / `@mason-ui/react`）

> 精磨黑石（Honed Black Basalt）× 精磨白石（Honed White Limestone）黑白双极建筑石材 React 设计系统与工程工作台组件库。
> 基于 **Tailwind CSS v4 核心引擎**（`@theme inline` + `@utility mason-*` + `tailwind-merge`）与 **原生 CSS `@layer`** 架构，融合 React Aria 无障碍原语、Motion 弹簧物理、React Context 材质传承、Compound Primitives + High-Level Presets 双层 API、`data-slot` / `classNames` 槽位定制与 Open-Code `registry.json`。

## 核心架构（Tailwind CSS v4 核心 + 物理材质引擎）

1. **Tailwind CSS v4 核心与双模零妥协分发**：
   - **`@theme inline` 令牌桥接（`theme.css`）**：将全部 `--mason-*` CSS 变量映射为原生 Tailwind v4 Token（`bg-mason-canvas`、`text-mason-ink`、`border-mason-border`、`rounded-mason-md`、`h-mason-md`、`px-mason-px-md`、`font-mason-mono`），自动随黑石/白石切换、`<MasonSurfaceProvider>` 局部材质与自定义注册石材同步响应。
   - **一等物理材质 `@utility`（`utilities.css`）**：将 1.5px 倒角凸起、CNC 凹槽、凹凸形变动画与浮层石板封装为可组合 Tailwind Utility：`mason-extruded`、`mason-extruded-primary`、`mason-extruded-danger`、`mason-extruded-pill`、`mason-carved`、`mason-depth-morph`、`mason-is-carved`、`mason-is-extruded`、`mason-sheet`、`mason-obsidian-slab`、`mason-selected-surface`、`mason-seam-b`、`mason-seam-t`、`mason-focus-ring`。支持直接组合任意 Tailwind 变体（如 `hover:mason-is-carved`、`active:scale-95`）。
   - **扩展 `tailwind-merge` 的 `cn()`**：完整识别 `mason-extruded` ↔ `mason-carved` ↔ `mason-depth-morph` ↔ `mason-selected-surface`、`mason-is-carved` ↔ `mason-is-extruded` 以及 `rounded-mason-*` / `h-mason-*` / `text-mason-*` 冲突组，消费者通过 `className` 或 `classNames` 传任意 Tailwind 类都能 100% 确定性覆写。
   - **双模分发**：
     - **Tailwind v4 宿主**：`@import "@mason-ui/react/tailwind.css"; @import "tailwindcss";`（内置 `@source "./*.js";`，共享唯一 JIT 工具池，零重复打包）。
     - **非 Tailwind 宿主**：`import '@mason-ui/react/styles.css';`（通过 `@tailwindcss/cli` 预编译组件所需的 `@layer utilities` 且**不含 Preflight**，开箱即用不破坏宿主原有 Reset）。
2. **原生 CSS `@layer` 确定性层叠（零结构性 `!important`）**：
   - 顶层 `layers.css` 显式声明层叠顺序：
     `@layer theme, base, mason.tokens, mason.base, mason.primitives, mason.components, mason.materials, mason.workbench, components, mason.overrides, utilities;`
   - Tailwind `base`（Preflight）永远低于 Mason 组件层，而 Tailwind `utilities` 与未分层用户样式永远高于 Mason 组件与材质层，无需 `!important` 即可 100% 稳定覆写。
   - 组件专属 CSS（`styles/components/*.css`、`workbench.css`）经由 Tailwind v4 全面瘦身，仅保留非原子的物理光影、状态机与微交互规则。
3. **正交物理语义原语（`physical-primitives.css`）**：
   - 将凹凸物理规律抽象为可复用的属性契约：`data-mason-depth="carved | flush | raised | float"`、`data-mason-control="sm | md | lg"`、`data-mason-interactive="key | well"`。
4. **React Context 材质传承与统一浮层原语（`MasonSurfaceProvider` + `MasonOverlayPopover`）**：
   - `StoneCard` 与自定义石材容器通过 `<MasonSurfaceProvider stone="basalt" | "limestone">` 向下传播材质与明暗极性。
   - 所有 Portal 浮层（`Select`、`Menu`、`DropdownMenu`、`Popover`、`Tooltip`、`Dialog`、`Drawer`）通过 `useMasonSurface()` 自动继承父级黑白石材，彻底告别 fragile DOM `closest()` 查询。
5. **双层组件 API（Compound Primitives + High-Level Presets）**：
   - **组合原语层**（极致扩展性）：`Select.Root / Label / Trigger / Value / Indicator / Popover / ListBox / Item`、`Menu.Root / Popover / Content / Section / SectionLabel / Item / Separator`、`Accordion.Root / Item / Trigger / Content`、`Dialog.Header / Body / Footer`、`Tabs / TabList / Tab / TabPanel`。
   - **便捷预设层**（开箱即用）：`SelectField`、`DropdownMenu`、`Accordion(items)`、`Dialog`、`Drawer` 均直接构建于组合原语之上，保持 100% 统一视觉与向后兼容。
6. **通用 `data-slot` 契约、`classNames` 槽位定制与 Open-Code `registry.json`**：
   - 内置基于 `tailwind-merge` 扩展的 `cn()`、`slotClass()`、`createVariants()` 与 `createSlotVariants()`。
   - 所有复杂组件暴露语义化 `data-slot="..."` 属性与强类型 `classNames={{ trigger, popover, item, ... }}` 精细覆写接口。
   - 支持 `@mason-ui/react/core`、`/provider`、`/button`、`/surface`、`/layout`、`/field`、`/collections`、`/dates`、`/overlays`、`/controls`、`/feedback`、`/navigation`、`/toolbar`、`/workbench` 子路径导入及 `@mason-ui/react/registry.json` Open-Code 清单。

## 统一度量衡与凹凸物理规范（Design Grammar）

### 1. 统一控件高度阶梯（严格 3 档对齐）

| 规格 | Token | 高度 | 水平内边距 | 字号 | 圆角 | 适用组件 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 紧凑工具栏 | `--mason-h-sm` | **`32px`** | `10px` | `12px` | `8px` (`--mason-radius-sm`) | `Button(sm)`、`IconButton(sm)`、`ThemeToggle`、`Input(sm)`、`SelectField(sm)`、`Slider(sm)`、`SegmentedControl(sm)` |
| 标准表单行（默认） | `--mason-h-md` | **`38px`** | `14px` | `13px` | `10px` (`--mason-radius-md`) | `Button(md)`、`Input`、`InputShell`、`SelectField`、`Slider`、`SegmentedControl(md)`、`Tabs(pill)`、`HoldButton` |
| 大号 / 雕石面板 | `--mason-h-lg` | **`44px`** | `18px` | `14px` | `10px` (`--mason-radius-md`) | `Button(lg)`、`Input(lg)`、`SelectField(lg)` 及 `StoneCard` 内部全部表单与按钮控件 |

### 2. 四层凹凸物理法则（Carved vs Raised Elevation Grammar）

| 层级 | `data-mason-depth` | 物理形态 | 代表组件 | 光影与交互物理 |
| :--- | :--- | :--- | :--- | :--- |
| **Level -1 · 凹陷雕槽** | `carved` | 内凹进石材内部（`--mason-recess` / `--mason-carve-shadow`） | `Input`、`TextArea`、`Select.Trigger`、`NumberField`、`Slider` 槽、`Switch` 轨、`Checkbox` 槽、`Radio` 环、`SegmentedControl`、`CoveWell` | 顶部内落影 + 底部受光亮唇；悬停仅提亮槽壁边框不位移；聚焦采用克制的单色雕刻石唇微光 |
| **Level 0 · 平齐基准** | `flush` | 与画布齐平 | `AppShell`、`Divider`、`Button(ghost / outline / tertiary)`、`Tabs(underline)` | 保持架构安静基准，悬停轻染底色 |
| **Level +1 · 浮雕突出** | `raised` | 凸起于石面之上（`--mason-bevel` / `--mason-cta-shadow`） | `Button(primary / stone / secondary / danger)`、`HoldButton`、`ThemeToggle`、`Kbd`、滑块键帽、`Surface(plate)`、`Alert` | 顶部镜面高光 + 底部压暗锚边；悬停微升 `-1px`，按压下沉 `scale(0.975)` 并压缩落影 |
| **Level +2 · 悬浮石碑** | `float` | 独立悬浮于工作台之上 | `StoneCard`、`Dialog`、`Drawer`、`MasonOverlayPopover`、`Tooltip`、`Toast` | CNC 倒角高光边 + 多级漫反射阴影 + 方向性临界阻尼弹簧入场 |

## 快速开始

> **布局提示（Sticky Header + 弹层防脱锚）**：所有浮层与模态框基于 React Aria 的 `usePreventScroll()` 锁定 `<html>` 滚动。若宿主页面包含 `position: sticky` 顶栏，请对 `body` 使用 `overflow-x: clip`（`base.css` 已默认配置），避免使用 `overflow-x: hidden` 导致弹窗打开时 `body` 被强制转为滚动容器而使顶栏脱锚。

### 1. 样式引入（双模支持）

**方式 A · Tailwind CSS v4 项目（推荐，共享 JIT 工具池）**

在应用主 CSS 文件顶部引入 `@mason-ui/react/tailwind.css`（或轻量核心入口 `@mason-ui/react/tailwind-core.css`，不含 `dates` / `collections` / `layout` / `materials` / `workbench`，大幅缩减轻量桌面端或 Web 体积；务必位于 `@import "tailwindcss";` 之前以保证 `@layer` 顺序）：

```css
/* 完整入口（含日历、表格、布局、石材 Shader 与工作台样式） */
@import "@mason-ui/react/tailwind.css";
@import "tailwindcss";

/* 或：轻量核心入口（仅基础高频控件：Button / Surface / Field / Controls / Navigation / Feedback / Overlays） */
@import "@mason-ui/react/tailwind-core.css";
@import "tailwindcss";
```

> **提示 · GitHub 子目录安装**：支持直接通过 `pnpm add "@mason-ui/react@github:bug-origin/mason-ui#path:web"` 安装源码子路径。
> **提示 · 深浅模式侧边栏激活文字对比度**：使用 `.mason-extruded-pill` 做侧边栏激活胶囊时，请搭配 `text-mason-rail-active-ink`（或直接使用内置的 `RailNav` 组件），避免在精磨白石浅色模式下出现“黑字压黑底”。

**方式 B · 非 Tailwind 项目（零配置预编译，不含 Preflight）**

```tsx
import '@mason-ui/react/styles.css';
```

### 2. 基础使用（便捷预设层 + Tailwind 自由组合 + 自动材质继承）

```tsx
import {
  MasonProvider,
  StoneCard,
  Button,
  Field,
  SelectField,
  toast,
} from '@mason-ui/react';

export function App() {
  return (
    <MasonProvider>
      {/* StoneCard 自动注入 MasonSurfaceProvider，内部 Select / Menu / Dialog 自动继承黑石极性 */}
      <StoneCard stone="basalt" title="建筑控制舱" shader interactiveLight>
        <div className="mason-carved rounded-mason-lg p-4 flex flex-col gap-3">
          <Field label="工作区名称" value="Obsidian" onChange={() => {}} />
          <SelectField
            label="模式"
            value="auto"
            onChange={() => {}}
            options={[{ value: 'auto', label: '自动模式' }]}
            classNames={{ trigger: 'w-56' }}
          />
        </div>
        <Button
          variant="primary"
          className="px-6 rounded-full"
          onPress={() => toast.success('Mason UI 已就绪')}
        >
          保存
        </Button>
      </StoneCard>
    </MasonProvider>
  );
}
```

### 3. 组合原语（Compound Primitives）精细扩展

```tsx
import { Select, Menu, Accordion, Button, Badge } from '@mason-ui/react';

export function CustomControls() {
  return (
    <>
      <Select.Root defaultSelectedKey="basalt">
        <Select.Label>石材表面</Select.Label>
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <Select.ListBox>
            <Select.Item id="basalt" badge={<Badge tone="stone">暗</Badge>}>
              精磨黑石
            </Select.Item>
            <Select.Item id="limestone" badge={<Badge tone="neutral">明</Badge>}>
              精磨白石
            </Select.Item>
          </Select.ListBox>
        </Select.Popover>
      </Select.Root>

      <Accordion type="single" defaultExpandedIds={['arch']}>
        <Accordion.Item id="arch">
          <Accordion.Trigger subtitle="原生 @layer + 槽位契约">可扩展架构</Accordion.Trigger>
          <Accordion.Content>无需 !important 即可自由组合与覆盖任意槽位。</Accordion.Content>
        </Accordion.Item>
      </Accordion>
    </>
  );
}
```

### 4. 子路径按需引入（严格 Tree-Shaking 速查表）

在多窗口或轻量应用中，强烈推荐按子路径按需导入，避免根 barrel 拉入未使用的组件 chunk：

| 子路径 | 导出内容 |
| :--- | :--- |
| `@mason-ui/react/provider` | `MasonProvider`（独立超轻入口，不引入其余组件） |
| `@mason-ui/react/core` | `MasonProvider`、`MasonSurfaceProvider`、`useMasonSurface`、`MasonLocaleProvider`、`useMasonLocale`、`useMasonMessages`、`cn`、`slotClass`、`createVariants`、`createSlotVariants`、`assignRef`、`mergeRefs`、`registerMasonStone`、`MasonOverlayPopover`、`useCarvedPointerLight` |
| `@mason-ui/react/button` | `Button`、`IconButton`、`buttonVariants` |
| `@mason-ui/react/surface` | `Surface`、`ObsidianSlab`、`CoveWell`、`StoneCard`、`surfaceVariants`、`isLightStoneFinish` |
| `@mason-ui/react/layout` | `Stack`、`VStack`、`HStack`、`Cluster`、`Spacer`、`Container`、`Grid`、`GridItem`、`PageHeader`、`Section`、`Panel`、`PanelHeader`、`PanelBody`、`PanelFooter`、`ScrollArea`、`SplitPane` |
| `@mason-ui/react/field` | `Field`、`Input`、`TextArea`、`TextField`、`Label`、`SelectField`、`Select`（组合原语）、`NativeSelect`、`SearchField`、`ComboBox` |
| `@mason-ui/react/controls` | `Switch`、`Checkbox`、`CheckboxGroup`、`RadioGroup`、`Radio`、`Slider`、`NumberField`、`ToggleButton`、`ToggleButtonGroup`、`HoldButton`、`StoneKnob`、`StoneMeter`、`ThemeToggle`、`ThemeModeSelector`、`StoneFinishSelector`、`useStoneAudio` |
| `@mason-ui/react/navigation` | `Tabs`、`TabList`、`Tab`、`TabPanel`、`SegmentedControl`、`RailNav`、`Toolbar`、`ToolbarGroup`、`ToolbarButton`、`ToolbarSeparator`、`StepDots`、`Stepper`、`Accordion`、`Breadcrumbs`、`Pagination`、`Divider` |
| `@mason-ui/react/toolbar` | `Toolbar`、`ToolbarGroup`、`ToolbarButton`、`ToolbarSeparator`（独立轻量编辑器工具栏入口） |
| `@mason-ui/react/feedback` | `Alert`、`Badge`、`StatusBeacon`、`TagGroup`、`ProgressBar`、`ProgressCircle`、`StepDots`、`Stepper`、`Spinner`、`Skeleton`、`Avatar`、`AvatarGroup`、`Kbd`、`Shortcut`、`EmptyState`、`toast`、`createToastStore`、`MasonToaster` |
| `@mason-ui/react/overlays` | `Dialog`、`DialogHeader`、`DialogBody`、`DialogFooter`、`Drawer`、`Popover`、`DropdownMenu`、`Menu`（组合原语）、`Tooltip` |
| `@mason-ui/react/collections` | `ListBox`、`Table` |
| `@mason-ui/react/dates` | `Calendar`、`RangeCalendar`、`DateField`、`TimeField`、`DatePicker`、`DateRangePicker` |
| `@mason-ui/react/workbench` | `AppShell`、`CommandPalette`、`CodeSlab`、`ConsoleTrace`、`DiffViewer`、`TelemetryCard`、`TelemetryGrid`、`ApprovalCard` |
| `@mason-ui/react/theme` | `configureMasonTheme`、`setMasonTheme`、`toggleMasonTheme`、`setMasonStoneFinish`、`useMasonTheme`、`useMasonStone`、`MASON_THEME_INIT_SCRIPT` |
| `@mason-ui/react/motion` | `masonSpringStone` / `Pill` / `Sheet` / `Ceramic` / `Detent` / `Indicator` / `Snappy`、`masonEase*`、`masonModal` / `Popover` / `Toast` / `AccordionBody` 等（纯字面量类型，兼容 Motion 12–15+）、`useReducedMotionPreference` |

```tsx
import { MasonProvider } from '@mason-ui/react/provider';
import { Button } from '@mason-ui/react/button';
import { Surface } from '@mason-ui/react/surface';
import { SelectField } from '@mason-ui/react/field';
import { RailNav, SegmentedControl } from '@mason-ui/react/navigation';
import { Badge, Kbd, Shortcut } from '@mason-ui/react/feedback';
import { Dialog, Menu } from '@mason-ui/react/overlays';
```

## 本地预览与构建

### 组件展厅

进入展厅后可按名称或中文说明搜索。切换顶部的黑石与白石，可以在同一种材质下比较输入框、日历和弹层。

| 子路径 | 组件 | 可试的交互 |
| --- | --- | --- |
| `/field` | `SearchField`、`ComboBox` | 输入过滤、清空搜索、方向键选项、Enter 确认与 Esc 收起 |
| `/collections` | `ListBox`、`Table` | 列表单选与多选、键盘导航、文本与数值列排序、自定义单元格和空结果 |
| `/dates` | `Calendar`、`RangeCalendar`、`DateField`、`TimeField`、`DatePicker`、`DateRangePicker` | 逐段编辑年月日和时间，按月翻页，选择单日或跨月区间 |
| `/controls` | `CheckboxGroup`、`ToggleButton`、`ToggleButtonGroup` | 组合已有的 Checkbox，切换独立按键，或组合单选与多选键组 |
| `/feedback` | `AvatarGroup`、`ProgressCircle` | 展开折叠的成员名单，显示确定进度或等待状态 |

日期组件使用 React Aria 的日期值，可以传入 `@internationalized/date` 的 `CalendarDate` 或 `Time`。使用 `value` 和 `onChange` 可让输入框与日历同步，使用 `defaultValue` 可由组件管理选择。日期顺序、星期标题与月份切换按钮随 React Aria 的 `I18nProvider` 本地化。

```tsx
import { DateRangePicker, Table } from '@mason-ui/react';

const samples = [{ id: 'BA-04', stone: '玄武岩', thickness: 18 }];

export function Inspection() {
  return (
    <>
      <DateRangePicker label="检验区间" />
      <Table
        aria-label="石样档案"
        rows={samples}
        columns={[
          { id: 'stone', label: '石样', render: (row) => row.stone },
          {
            id: 'thickness', label: '厚度', align: 'end',
            render: (row) => `${row.thickness} mm`,
            sortValue: (row) => row.thickness,
          },
        ]}
      />
    </>
  );
}
```

```bash
# 启动交互式 Showcase 预览站
npm run showcase -w @mason-ui/react

# 构建独立可发布产物（多入口 ESM + .d.ts + 模块化 CSS + registry.json）
npm run build -w @mason-ui/react

# 类型检查
npm run typecheck -w @mason-ui/react

# 运行展厅交互回归（Playwright Chromium 与 WebKit）
npm run test:showcase -w @mason-ui/react
```
