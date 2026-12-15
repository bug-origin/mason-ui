import { memo, startTransition, Suspense, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Columns2,
  Copy,
  Cpu,
  FolderGit2,
  GitBranch,
  Layers,
  Lock,
  Mail,
  PanelLeft,
  PanelRight,
  Search,
  Settings2,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  Accordion,
  Alert,
  AppShell,
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  Checkbox,
  Cluster,
  CodeSlab,
  Container,
  Dialog,
  Divider,
  Drawer,
  DropdownMenu,
  Field,
  Grid,
  GridItem,
  HStack,
  HoldButton,
  IconButton,
  Kbd,
  MasonNumber,
  MasonSurfaceProvider,
  NumberField,
  PageHeader,
  Pagination,
  Panel,
  Popover,
  ProgressBar,
  Radio,
  RadioGroup,
  ScrollArea,
  SearchField,
  Section,
  SegmentedControl,
  SelectField,
  Skeleton,
  Slider,
  Spacer,
  Spinner,
  SplitPane,
  StatusBeacon,
  StoneKnob,
  StoneMeter,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TagGroup,
  Tooltip,
  VStack,
  bakeStoneTexture,
  isLightStoneFinish,
  masonStaggerDelay,
  toast,
  useReducedMotionPreference,
  type MasonDrawerSide,
  type MasonSpace,
  type MasonSplitOrientation,
  type MasonStoneFinish,
  type TagItem,
} from '../src';
import { STONE_PRESETS } from './StoneSwiper';
import { catalogSpecimens } from './CatalogSpecimens';

const categories = [
  { id: 'all', label: '全部' },
  { id: 'forms', label: '表单按钮' },
  { id: 'dates', label: '日期时间' },
  { id: 'collections', label: '列表数据' },
  { id: 'tactile', label: '开关量程' },
  { id: 'feedback', label: '导航反馈' },
  { id: 'overlays', label: '浮层代码' },
  { id: 'layout', label: '布局结构' },
] as const;
type CategoryId = (typeof categories)[number]['id'];
const categoryOptions = categories.map((item) => ({ value: item.id, label: item.label }));

interface SpecimenCellDef {
  id: string;
  name: string;
  caption: string;
  category: Exclude<CategoryId, 'all'>;
  render: () => ReactNode;
}

export interface ComponentGridProps {
  stone: MasonStoneFinish;
}

function SliderSpecimen() {
  const [volume, setVolume] = useState(64);
  return (
    <div className="ms-demo-full">
      <Slider
        label="环境光强度"
        value={volume}
        onChange={setVolume}
        minValue={0}
        maxValue={100}
      />
    </div>
  );
}

function KnobSpecimen() {
  const [knobVal, setKnobVal] = useState(72);
  return (
    <StoneKnob
      label="光源俯仰"
      value={knobVal}
      onChange={setKnobVal}
      min={0}
      max={100}
      formatValue={(v) => `${v}%`}
      size={92}
    />
  );
}

function MeterSpecimen() {
  const [meterVal, setMeterVal] = useState(68);
  return (
    <div className="ms-demo-full ms-demo-stack">
      <StoneMeter label="合成层负载" value={meterVal} segments={14} />
      <div className="ms-demo-row" style={{ justifyContent: 'space-between' }}>
        <span className="ms-mono-readout">
          <MasonNumber value={meterVal * 1.8} format={(n) => `${n.toFixed(0)} fps`} />
        </span>
        <Button
          size="sm"
          variant="secondary"
          onPress={() => setMeterVal((v) => ((v + 21) % 88) + 12)}
        >
          脉冲
        </Button>
      </div>
    </div>
  );
}

function ProgressSpecimen() {
  const [progress, setProgress] = useState(74);
  return (
    <div className="ms-demo-full ms-demo-stack">
      <ProgressBar label="材质编译" value={progress} tone="emerald" />
      <div className="ms-demo-row" style={{ justifyContent: 'space-between' }}>
        <div className="ms-demo-row" style={{ gap: 10 }}>
          <Spinner size="sm" />
          <Spinner size="md" />
        </div>
        <Button
          size="sm"
          variant="secondary"
          onPress={() => setProgress((p) => (p + 23) % 101)}
        >
          推进
        </Button>
      </div>
    </div>
  );
}

function SwitchSpecimen() {
  const [notify, setNotify] = useState(true);
  return (
    <div className="ms-demo-full ms-demo-stack">
      <Switch label="实时消息通知" isSelected={notify} onChange={setNotify} />
      <Switch label="只读锁定态" isSelected={false} isDisabled />
    </div>
  );
}

function CheckboxSpecimen() {
  const [checked, setChecked] = useState(true);
  return (
    <div className="ms-demo-full ms-demo-stack">
      <Checkbox label="启用快捷键悬浮提示" isSelected={checked} onChange={setChecked} />
      <Checkbox label="自动隔离 Git Worktree" defaultSelected />
    </div>
  );
}

function RadioSpecimen() {
  const [mode, setMode] = useState('dark');
  return (
    <div className="ms-demo-full">
      <RadioGroup label="默认渲染倾向" value={mode} onChange={setMode}>
        <Radio value="light">浅瓷</Radio>
        <Radio value="dark">暗石</Radio>
        <Radio value="auto">跟随</Radio>
      </RadioGroup>
    </div>
  );
}

function SegmentedSpecimen() {
  const [segment, setSegment] = useState<'studio' | 'specs' | 'tokens'>('studio');
  return (
    <div className="ms-demo-full">
      <SegmentedControl
        fullWidth
        value={segment}
        onChange={setSegment}
        options={[
          { id: 'studio', label: '展厅' },
          { id: 'specs', label: '规范' },
          { id: 'tokens', label: '变量' },
        ]}
      />
    </div>
  );
}

function TagGroupSpecimen() {
  const [selectedTags, setSelectedTags] = useState<string[]>(['obsidian', 'motion']);
  const [removableTags, setRemovableTags] = useState<TagItem[]>([
    { id: 'basalt', label: '玄武岩', tone: 'stone' },
    { id: 'aria', label: 'React Aria', tone: 'emerald' },
    { id: 'webgl', label: 'PBR', tone: 'lavender' },
  ]);
  return (
    <div className="ms-demo-full ms-demo-stack">
      <TagGroup
        selectedIds={selectedTags}
        onToggle={(id) =>
          setSelectedTags((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
          )
        }
        items={[
          { id: 'obsidian', label: '黑曜石' },
          { id: 'motion', label: '120Hz' },
          { id: 'webgl', label: 'PBR' },
        ]}
      />
      <TagGroup
        items={removableTags}
        onRemove={(id) => setRemovableTags((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}

function PaginationSpecimen({ stone }: { stone: MasonStoneFinish }) {
  const [page, setPage] = useState(2);
  return (
    <div className="ms-demo-col">
      <Breadcrumbs
        items={[
          { id: 'root', label: 'mason-ui', icon: <FolderGit2 size={12} />, onClick: () => toast('根目录') },
          { id: 'src', label: 'components', onClick: () => toast('components') },
          { id: 'stone', label: stone },
        ]}
      />
      <Pagination page={page} totalPages={6} onChange={setPage} size="sm" />
    </div>
  );
}

function ButtonSpecimen() {
  const [pending, setPending] = useState(false);
  return (
    <div className="ms-demo-col">
      <div className="ms-demo-row">
        <Button variant="primary" onPress={() => toast.success('主操作已触发')}>
          保存
        </Button>
        <Button variant="secondary" onPress={() => toast('次级键帽已按下')}>
          取消
        </Button>
        <Button variant="outline" onPress={() => toast('描边按钮已触发')}>
          描边
        </Button>
      </div>
      <div className="ms-demo-row">
        <Button
          size="sm"
          variant="secondary"
          isPending={pending}
          onPress={() => {
            setPending(true);
            window.setTimeout(() => {
              setPending(false);
              toast.success('异步执行完成');
            }, 900);
          }}
        >
          {pending ? '处理中…' : '异步态'}
        </Button>
        <Button size="sm" variant="danger" onPress={() => toast.warning('危险操作')}>
          删除
        </Button>
        <IconButton label="设置" variant="secondary" size="sm" onPress={() => toast('打开设置')}>
          <Settings2 size={14} />
        </IconButton>
      </div>
    </div>
  );
}

function InputSpecimen() {
  const [email, setEmail] = useState('hello@mason-ui.dev');
  return (
    <div className="ms-demo-full">
      <Field
        label="Email address"
        type="email"
        value={email}
        onChange={setEmail}
        placeholder="hello@example.com"
        leadingIcon={<Mail size={15} />}
      />
    </div>
  );
}

function TextAreaSpecimen() {
  const [notes, setNotes] = useState('哑光火山玄武岩与白瓷切面，严格统一 38px 高度与单色石唇聚焦。');
  return (
    <div className="ms-demo-full">
      <Field label="工程备注" multiline rows={3} value={notes} onChange={setNotes} />
    </div>
  );
}

function SelectSpecimen() {
  const [role, setRole] = useState('builder');
  return (
    <div className="ms-demo-full">
      <SelectField
        label="默认角色权限"
        value={role}
        onChange={setRole}
        options={[
          {
            value: 'architect',
            label: '架构师 · Planner',
            description: '只读审查仓库并拆解方案',
            icon: <Shield size={14} />,
            badge: <Badge tone="lavender">只读</Badge>,
          },
          {
            value: 'builder',
            label: '工程师 · Builder',
            description: '独立 Worktree 沙箱编码',
            icon: <Cpu size={14} />,
            badge: <Badge tone="emerald">读写</Badge>,
          },
          {
            value: 'reviewer',
            label: '评审 · Reviewer',
            description: '聚焦安全与边界校验',
            icon: <Search size={14} />,
          },
        ]}
      />
    </div>
  );
}

function NumberSpecimen() {
  const [workers, setWorkers] = useState(4);
  return (
    <div className="ms-demo-full">
      <NumberField
        label="并行工作节点"
        value={workers}
        onChange={setWorkers}
        minValue={1}
        maxValue={16}
        step={1}
        unit="路"
      />
    </div>
  );
}

function OverlaysSpecimen({ presetName }: { presetName: string }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerSide, setDrawerSide] = useState<MasonDrawerSide | null>(null);
  const [workspaceSlug, setWorkspaceSlug] = useState('mason-studio');
  const [drawerWorkers, setDrawerWorkers] = useState(4);
  const [drawerAutoSuspend, setDrawerAutoSuspend] = useState(true);
  const [drawerLogMode, setDrawerLogMode] = useState<'concise' | 'standard' | 'verbose'>('standard');

  return (
    <>
      <div className="ms-demo-col">
        <div className="ms-demo-row">
          <Button variant="primary" size="sm" onPress={() => setDialogOpen(true)}>
            模态窗口
          </Button>
          <Button variant="secondary" size="sm" onPress={() => setDrawerSide('right')}>
            右侧抽屉
          </Button>
          <Button variant="outline" size="sm" onPress={() => setDrawerSide('bottom')}>
            底部抽屉
          </Button>
        </div>
        <div className="ms-demo-row">
          <Button
            size="sm"
            variant="secondary"
            onPress={() =>
              toast.success('已弹出可滑动通知', {
                description: '向右拖拽或轻甩即可顺滑消除',
              })
            }
          >
            弹出 Toast
          </Button>
          <Skeleton variant="rect" width={88} height={24} />
        </div>
      </div>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={`新建工作区 · ${presetName}`}
        subtitle="内置无障碍焦点捕获与光学毛玻璃遮罩。"
        footer={
          <>
            <Button variant="secondary" onPress={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button
              variant="primary"
              onPress={() => {
                setDialogOpen(false);
                toast.success('配置已保存');
              }}
            >
              <Check size={14} />
              确认保存
            </Button>
          </>
        }
      >
        <Field label="工作区标识" value={workspaceSlug} onChange={setWorkspaceSlug} />
      </Dialog>

      <Drawer
        open={drawerSide !== null}
        onClose={() => setDrawerSide(null)}
        side={drawerSide ?? 'right'}
        title={drawerSide === 'bottom' ? '快速部署抽屉' : '沙箱检视器'}
        subtitle="悬浮内嵌石材面板 · 临界阻尼弹簧滑入。"
        footer={
          <>
            <Button variant="secondary" onPress={() => setDrawerSide(null)}>
              关闭
            </Button>
            <Button
              variant="primary"
              onPress={() => {
                setDrawerSide(null);
                toast.success('抽屉设置已应用');
              }}
            >
              应用更改
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Alert
            tone="emerald"
            title={`当前材质：${presetName}`}
            description="悬浮抽屉与内部控件共享统一倒角与单色聚焦语言。"
          />
          <NumberField
            label="并发沙箱数量"
            value={drawerWorkers}
            onChange={setDrawerWorkers}
            minValue={1}
            maxValue={16}
            unit="个"
          />
          <Divider />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="mason-label">输出日志粒度</span>
            <SegmentedControl
              ariaLabel="输出日志粒度"
              fullWidth
              value={drawerLogMode}
              onChange={(v) => setDrawerLogMode(v as 'concise' | 'standard' | 'verbose')}
              options={[
                { id: 'concise', label: '精简' },
                { id: 'standard', label: '标准' },
                { id: 'verbose', label: '详尽' },
              ]}
            />
          </div>
          <Switch
            isSelected={drawerAutoSuspend}
            onChange={setDrawerAutoSuspend}
            label="空闲自动挂起"
            description="超时 15 分钟自动释放隔离沙箱以节省算力"
          />
        </div>
      </Drawer>
    </>
  );
}

function SplitPaneSpecimen() {
  const [ratio, setRatio] = useState(0.42);
  const [orientation, setOrientation] = useState<MasonSplitOrientation>('horizontal');
  const pct = Math.round(ratio * 100);

  return (
    <div className="ms-demo-full ms-demo-stack">
      <HStack justify="between" gap="sm">
        <SegmentedControl
          size="sm"
          ariaLabel="分栏方向"
          value={orientation}
          onChange={(v) => setOrientation(v as MasonSplitOrientation)}
          options={[
            { id: 'horizontal', label: '左右分栏' },
            { id: 'vertical', label: '上下分栏' },
          ]}
        />
        <span className="ms-mono-readout">
          {pct}% · {100 - pct}%
        </span>
      </HStack>
      <SplitPane
        orientation={orientation}
        defaultRatio={0.42}
        minRatio={0.24}
        maxRatio={0.76}
        height={138}
        onRatioChange={setRatio}
        primary={
          <div className="ms-split-sample ms-split-sample--rail">
            <span className="ms-layout-kicker">RAIL</span>
            <div className="ms-split-line is-strong" />
            <div className="ms-split-line" />
            <div className="ms-split-line is-short" />
          </div>
        }
        secondary={
          <div className="ms-split-sample">
            <HStack justify="between" gap="xs">
              <span className="ms-layout-kicker">STAGE</span>
              <Badge tone="emerald" dot>
                120Hz
              </Badge>
            </HStack>
            <div className="ms-split-well">拖拽中缝 · 双击复位</div>
          </div>
        }
      />
    </div>
  );
}

function StackGridSpecimen() {
  const [mode, setMode] = useState<'bento' | 'hstack' | 'vstack'>('bento');
  const [gap, setGap] = useState<MasonSpace>('sm');

  return (
    <div className="ms-demo-full ms-demo-stack">
      <HStack justify="between" gap="sm" wrap>
        <SegmentedControl
          size="sm"
          ariaLabel="布局模式"
          value={mode}
          onChange={(v) => setMode(v as 'bento' | 'hstack' | 'vstack')}
          options={[
            { id: 'bento', label: 'Bento' },
            { id: 'hstack', label: 'HStack' },
            { id: 'vstack', label: 'VStack' },
          ]}
        />
        <Cluster gap="xs">
          <Button
            size="sm"
            variant={gap === 'sm' ? 'primary' : 'secondary'}
            onPress={() => setGap('sm')}
          >
            8px
          </Button>
          <Button
            size="sm"
            variant={gap === 'md' ? 'primary' : 'secondary'}
            onPress={() => setGap('md')}
          >
            14px
          </Button>
        </Cluster>
      </HStack>

      {mode === 'bento' && (
        <Grid columns={3} gap={gap}>
          <GridItem colSpan={2}>
            <div className="ms-layout-tile ms-layout-tile--sheet">
              <span>colSpan=2</span>
              <strong>主画布</strong>
            </div>
          </GridItem>
          <GridItem>
            <div className="ms-layout-tile ms-layout-tile--carved">
              <span>1 col</span>
              <strong>指标</strong>
            </div>
          </GridItem>
          <GridItem>
            <div className="ms-layout-tile ms-layout-tile--carved">
              <span>1 col</span>
              <strong>槽位</strong>
            </div>
          </GridItem>
          <GridItem colSpan={2}>
            <div className="ms-layout-tile ms-layout-tile--sheet">
              <span>colSpan=2</span>
              <strong>时间轴</strong>
            </div>
          </GridItem>
        </Grid>
      )}

      {mode === 'hstack' && (
        <Section surface="plate" gap="xs">
          <HStack gap={gap} divided align="center">
            <div className="ms-layout-metric">
              <span>主区</span>
              <strong>60%</strong>
            </div>
            <div className="ms-layout-metric">
              <span>检视</span>
              <strong>24%</strong>
            </div>
            <div className="ms-layout-metric">
              <span>边栏</span>
              <strong>16%</strong>
            </div>
          </HStack>
        </Section>
      )}

      {mode === 'vstack' && (
        <Section surface="plate" gap="xs">
          <VStack gap={gap} divided>
            <HStack justify="between">
              <span className="ms-layout-row-label">顶栏 Header</span>
              <span className="ms-mono-readout">48px</span>
            </HStack>
            <HStack justify="between">
              <span className="ms-layout-row-label">内容区 Stage</span>
              <span className="ms-mono-readout">1fr</span>
            </HStack>
            <HStack justify="between">
              <span className="ms-layout-row-label">状态栏 Footer</span>
              <span className="ms-mono-readout">28px</span>
            </HStack>
          </VStack>
        </Section>
      )}
    </div>
  );
}

function PanelHeaderSpecimen() {
  const [variant, setVariant] = useState<'sheet' | 'carved'>('sheet');

  return (
    <div className="ms-demo-full">
      <Panel
        variant={variant}
        padding="sm"
        footer={
          <>
            <span className="ms-layout-kicker">CNC SEAM · BEVEL</span>
            <Spacer />
            <Button
              size="sm"
              variant="secondary"
              onPress={() => setVariant((v) => (v === 'sheet' ? 'carved' : 'sheet'))}
            >
              切换{variant === 'sheet' ? '凹槽' : '浮板'}
            </Button>
          </>
        }
      >
        <div style={{ padding: '12px 14px' }}>
          <PageHeader
            compact
            bordered={false}
            icon={<Layers size={15} />}
            eyebrow="ARCHITECTURE"
            title="工作区布局面板"
            description="内置微刻槽缝、一体凸起倒角与底座 Footer。"
            actions={
              <Badge tone="stone" mono>
                {variant.toUpperCase()}
              </Badge>
            }
          />
        </div>
      </Panel>
    </div>
  );
}

function ScrollAreaSpecimen() {
  const items = [
    { id: '01', name: 'layers.css', meta: '@layer 顺序锁' },
    { id: '02', name: 'tokens.css', meta: '双极石材变量' },
    { id: '03', name: 'layout.css', meta: '栅格与分栏系统' },
    { id: '04', name: 'button.css', meta: '一体凸起倒角光' },
    { id: '05', name: 'form.css', meta: 'CNC 内凹雕刻槽' },
    { id: '06', name: 'overlay.css', meta: '悬浮内嵌窗与抽屉' },
    { id: '07', name: 'workbench.css', meta: '三栏工作台骨架' },
  ];

  return (
    <div className="ms-demo-full">
      <ScrollArea carved maxHeight={156} fadeEdges>
        <VStack gap="xs" style={{ padding: '10px 12px' }}>
          {items.map((row) => (
            <HStack key={row.id} justify="between" gap="sm" className="ms-scroll-row">
              <HStack gap="sm">
                <span className="ms-scroll-idx">{row.id}</span>
                <span className="ms-scroll-name">{row.name}</span>
              </HStack>
              <span className="ms-scroll-meta">{row.meta}</span>
            </HStack>
          ))}
        </VStack>
      </ScrollArea>
    </div>
  );
}

function AppShellSpecimen() {
  const [showRail, setShowRail] = useState(true);
  const [showInspector, setShowInspector] = useState(true);

  return (
    <div className="ms-demo-full ms-demo-stack">
      <HStack justify="between" gap="sm">
        <Cluster gap="xs">
          <Button
            size="sm"
            variant={showRail ? 'primary' : 'secondary'}
            onPress={() => setShowRail((v) => !v)}
          >
            <PanelLeft size={13} />
            侧栏
          </Button>
          <Button
            size="sm"
            variant={showInspector ? 'primary' : 'secondary'}
            onPress={() => setShowInspector((v) => !v)}
          >
            <PanelRight size={13} />
            检视
          </Button>
        </Cluster>
        <span className="ms-layout-kicker">
          <Columns2 size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
          3-COL
        </span>
      </HStack>

      <div className="ms-mini-shell-frame">
        <AppShell
          className="ms-mini-shell"
          sidebar={
            showRail ? (
              <div className="ms-mini-shell-rail">
                <span className="ms-mini-bar is-active" />
                <span className="ms-mini-bar" />
                <span className="ms-mini-bar is-short" />
              </div>
            ) : undefined
          }
          header={
            <HStack justify="between" fullWidth>
              <span className="ms-layout-kicker">STUDIO</span>
              <StatusBeacon status="online" label="已就绪" />
            </HStack>
          }
          inspector={
            <div className="ms-mini-shell-inspector">
              <span className="ms-layout-kicker">INSPECT</span>
              <span className="ms-mini-bar" />
              <span className="ms-mini-bar is-short" />
            </div>
          }
          inspectorOpen={showInspector}
          statusBar={
            <>
              <span>Basalt / Limestone</span>
              <span>120fps</span>
            </>
          }
        >
          <div className="ms-mini-shell-stage">
            <div className="ms-mini-stage-card" />
          </div>
        </AppShell>
      </div>
    </div>
  );
}

function ContainerSectionSpecimen() {
  const [surface, setSurface] = useState<'plate' | 'well' | 'subtle'>('plate');

  return (
    <div className="ms-demo-full ms-demo-stack">
      <SegmentedControl
        size="sm"
        fullWidth
        ariaLabel="分区表面层次"
        value={surface}
        onChange={(v) => setSurface(v as 'plate' | 'well' | 'subtle')}
        options={[
          { id: 'plate', label: '浮板 Plate' },
          { id: 'well', label: '凹槽 Well' },
          { id: 'subtle', label: '平铺 Subtle' },
        ]}
      />
      <Container size="sm" gutter="none">
        <Section
          surface={surface}
          title="响应式内容分区"
          description="Container 约束宽度，Section 承接石材表面层次。"
          actions={
            <Badge tone="stone" mono>
              {surface.toUpperCase()}
            </Badge>
          }
          gap="xs"
        >
          <Cluster gap="xs">
            <Badge tone="neutral">sm · 640px</Badge>
            <Badge tone="neutral">lg · 1120px</Badge>
          </Cluster>
        </Section>
      </Container>
    </div>
  );
}

interface SpecimenCardProps {
  cell: SpecimenCellDef;
  index: number;
  stone: MasonStoneFinish;
  cellTheme: 'light' | 'dark';
  hasBakedTex: boolean;
  reducedMotion: boolean;
  eager: boolean;
}

// Keep offscreen demos keyboard-accessible while spreading their initial React Aria setup across paints.
const pendingPreviews = new Set<() => void>();
let previewFrame = 0;
function mountPreviewBatch() {
  const jobs = pendingPreviews.values();
  startTransition(() => {
    for (let i = 0; i < 2; i++) {
      const job = jobs.next().value;
      if (!job) break;
      pendingPreviews.delete(job);
      job();
    }
  });
  previewFrame = pendingPreviews.size ? requestAnimationFrame(mountPreviewBatch) : 0;
}

const SpecimenCard = memo(function SpecimenCard({
  cell,
  index,
  stone,
  cellTheme,
  hasBakedTex,
  reducedMotion,
  eager,
}: SpecimenCardProps) {
  const [ready, setReady] = useState(eager);
  useEffect(() => {
    if (ready) return;
    const mount = () => setReady(true);
    if (eager) { mount(); return; }
    pendingPreviews.add(mount);
    if (!previewFrame) previewFrame = requestAnimationFrame(mountPreviewBatch);
    return () => {
      pendingPreviews.delete(mount);
      if (!pendingPreviews.size) {
        cancelAnimationFrame(previewFrame);
        previewFrame = 0;
      }
    };
  }, [eager, ready]);
  const showDemo = eager || ready;

  return (
    <motion.article
      id={`specimen-${cell.id}`}
      aria-labelledby={`specimen-name-${cell.id}`}
      tabIndex={showDemo ? undefined : 0}
      onFocus={showDemo ? undefined : () => setReady(true)}
      onPointerEnter={showDemo ? undefined : () => setReady(true)}
      className={`ms-cell ${hasBakedTex ? 'has-baked-tex' : ''}`.trim()}
      data-mason-stone={stone}
      data-mason-theme={cellTheme}
      style={
        hasBakedTex
          ? ({
              '--ms-tex-pos': `${((index * 23) % 70) + 15}% ${((index * 37) % 66) + 17}%`,
            } as CSSProperties)
          : undefined
      }
      initial={reducedMotion ? false : { opacity: 0, transform: 'translate3d(0px, 16px, 0px)' }}
      animate={{ opacity: 1, transform: 'translate3d(0px, 0px, 0px)' }}
      transition={{
        duration: reducedMotion ? 0 : 0.32,
        delay: reducedMotion ? 0 : masonStaggerDelay(Math.min(index, 9), 24, 190),
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className="ms-cell-stage" aria-busy={showDemo ? undefined : true}>
        {showDemo && <Suspense fallback={<Spinner size="sm" label="正在载入示例" />}>{cell.render()}</Suspense>}
      </div>
      <footer className="ms-cell-foot">
        <strong id={`specimen-name-${cell.id}`} className="ms-cell-name">{cell.name}</strong>
        <span className="ms-cell-cap">{cell.caption}</span>
      </footer>
    </motion.article>
  );
});

export function ComponentGrid({ stone }: ComponentGridProps) {
  const reducedMotion = useReducedMotionPreference();
  const [category, setCategory] = useState<CategoryId>('all');
  const [query, setQuery] = useState('');

  const preset = STONE_PRESETS.find((p) => p.id === stone) ?? STONE_PRESETS[0];
  const cellTheme = isLightStoneFinish(stone) ? 'light' : 'dark';
  // Unified 512x320 WebP cache key shared with StoneSwiper → 0.00ms instant cache hit
  const bakedStoneUrl = useMemo(() => bakeStoneTexture(stone, 512, 320), [stone]);
  const gridStyle = bakedStoneUrl
    ? ({ '--ms-baked-stone': `url("${bakedStoneUrl}")` } as CSSProperties)
    : undefined;

  const cells = useMemo<SpecimenCellDef[]>(
    () => [
      {
        id: 'button',
        name: 'Button',
        caption: '主次键帽',
        category: 'forms',
        render: () => <ButtonSpecimen />,
      },
      {
        id: 'hold-button',
        name: 'HoldButton',
        caption: '长按流光确认',
        category: 'forms',
        render: () => (
          <div className="ms-demo-col">
            <HoldButton
              tone="emerald"
              onCommit={() => toast.success('已确认执行不可逆操作')}
            >
              <Lock size={14} aria-hidden="true" />
              按住确认部署
            </HoldButton>
            <HoldButton
              tone="rose"
              size="sm"
              onCommit={() => toast.error('已清空本地缓存')}
            >
              长按重置沙箱
            </HoldButton>
          </div>
        ),
      },
      {
        id: 'input',
        name: 'Input',
        caption: '雕刻单行输入',
        category: 'forms',
        render: () => <InputSpecimen />,
      },
      {
        id: 'textarea',
        name: 'TextArea',
        caption: '多行雕槽输入',
        category: 'forms',
        render: () => <TextAreaSpecimen />,
      },
      {
        id: 'select',
        name: 'SelectField',
        caption: '自研雕石下拉',
        category: 'forms',
        render: () => <SelectSpecimen />,
      },
      {
        id: 'number-field',
        name: 'NumberField',
        caption: '数值步进雕槽',
        category: 'forms',
        render: () => <NumberSpecimen />,
      },
      ...catalogSpecimens,
    {
      id: 'switch',
      name: 'Switch',
      caption: '翡翠拨动开关',
      category: 'tactile',
      render: () => <SwitchSpecimen />,
    },
    {
      id: 'checkbox',
      name: 'Checkbox',
      caption: '宝石路径勾选',
      category: 'tactile',
      render: () => <CheckboxSpecimen />,
    },
    {
      id: 'radio',
      name: 'RadioGroup',
      caption: '翡翠芯单选环',
      category: 'tactile',
      render: () => <RadioSpecimen />,
    },
    {
      id: 'slider',
      name: 'Slider',
      caption: '陶瓷推子滑块',
      category: 'tactile',
      render: () => <SliderSpecimen />,
    },
    {
      id: 'knob',
      name: 'StoneKnob',
      caption: 'CNC 雕石旋钮',
      category: 'tactile',
      render: () => <KnobSpecimen />,
    },
    {
      id: 'meter',
      name: 'StoneMeter',
      caption: '嵌入式仪表条',
      category: 'tactile',
      render: () => <MeterSpecimen />,
    },
    {
      id: 'segmented',
      name: 'SegmentedControl',
      caption: '弹簧分段滑块',
      category: 'feedback',
      render: () => <SegmentedSpecimen />,
    },
    {
      id: 'tabs',
      name: 'Tabs',
      caption: '共享轨道标签',
      category: 'feedback',
      render: () => (
        <div className="ms-demo-full">
          <Tabs variant="underline" defaultSelectedKey="overview">
            <TabList aria-label="组件标签页">
              <Tab id="overview">概览</Tab>
              <Tab id="physics">物理</Tab>
              <Tab id="a11y">无障碍</Tab>
            </TabList>
            <TabPanel id="overview">
              <p className="ms-demo-note">点击或使用方向键切换，底轨以临界阻尼弹簧平滑跟进。</p>
            </TabPanel>
            <TabPanel id="physics">
              <p className="ms-demo-note">仅驱动合成层 transform 与 opacity，保持 120Hz 顺滑。</p>
            </TabPanel>
            <TabPanel id="a11y">
              <p className="ms-demo-note">基于 React Aria Tabs，原生支持 Home / End 与键盘焦点。</p>
            </TabPanel>
          </Tabs>
        </div>
      ),
    },
    {
      id: 'badge',
      name: 'Badge & Beacon',
      caption: '徽标与状态信标',
      category: 'feedback',
      render: () => (
        <div className="ms-demo-col">
          <div className="ms-demo-row">
            <Badge tone="stone" mono>MASON 0.1</Badge>
            <Badge tone="emerald" dot pulse>在线</Badge>
            <Badge tone="amber">沙箱</Badge>
            <Badge tone="lavender">只读</Badge>
          </div>
          <div className="ms-demo-row" style={{ gap: 14 }}>
            <StatusBeacon status="online" label="运行中" />
            <StatusBeacon status="thinking" label="推理" />
            <StatusBeacon status="working" label="构建" />
          </div>
          <div className="ms-demo-row" style={{ gap: 10 }}>
            <Avatar name="Mason" size="sm" status="online" />
            <Avatar name="Architect" emoji="🏛️" size="sm" status="thinking" />
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </div>
        </div>
      ),
    },
    {
      id: 'tags',
      name: 'TagGroup',
      caption: '石材筛选标签',
      category: 'feedback',
      render: () => <TagGroupSpecimen />,
    },
    {
      id: 'progress',
      name: 'Progress & Spinner',
      caption: '雕槽进度与加载',
      category: 'feedback',
      render: () => <ProgressSpecimen />,
    },
    {
      id: 'alert',
      name: 'Alert',
      caption: '语义架构提示',
      category: 'feedback',
      render: () => (
        <div className="ms-demo-full">
          <Alert
            tone="emerald"
            title="Worktree 隔离就绪"
            description="所有改动均在独立分支运行，随时可原子合入。"
          />
        </div>
      ),
    },
    {
      id: 'accordion',
      name: 'Accordion',
      caption: '阻尼折叠面板',
      category: 'feedback',
      render: () => (
        <div className="ms-demo-full">
          <Accordion
            type="single"
            defaultExpandedIds={['depth']}
            items={[
              {
                id: 'depth',
                title: '四层凹凸物理',
                content: '输入框与轨道内凹，按键与卡片凸起，浮层带 CNC 倒角悬浮。',
              },
              {
                id: 'focus',
                title: '单色石唇聚焦',
                content: '聚焦提亮雕刻切面微光，翡翠仅保留给功能镶嵌件。',
              },
            ]}
          />
        </div>
      ),
    },
    {
      id: 'pagination',
      name: 'Pagination',
      caption: '滑动分页与路径',
      category: 'feedback',
      render: () => <PaginationSpecimen stone={stone} />,
    },
    {
      id: 'dropdown',
      name: 'DropdownMenu',
      caption: '浮层操作菜单',
      category: 'overlays',
      render: () => (
        <DropdownMenu
          trigger={
            <Button variant="secondary">
              <Settings2 size={14} />
              工作区操作
            </Button>
          }
          groups={[
            {
              label: '快捷指令',
              items: [
                {
                  id: 'copy',
                  label: '复制石材 Token',
                  icon: <Copy size={13} />,
                  shortcut: ['⌘', 'C'],
                  onAction: () => toast.success(`已复制 ${preset.name} Token`),
                },
                {
                  id: 'branch',
                  label: '新建隔离 Worktree',
                  icon: <GitBranch size={13} />,
                  shortcut: ['⌘', 'N'],
                  onAction: () => toast.success('已创建新分支沙箱'),
                },
              ],
            },
            {
              label: '清理',
              items: [
                {
                  id: 'clean',
                  label: '清除缓存',
                  icon: <Trash2 size={13} />,
                  tone: 'danger',
                  onAction: () => toast.warning('已清理闲置缓存'),
                },
              ],
            },
          ]}
        />
      ),
    },
    {
      id: 'popover',
      name: 'Popover & Tooltip',
      caption: '锚定浮层与胶囊',
      category: 'overlays',
      render: () => (
        <div className="ms-demo-row">
          <Popover
            placement="bottom"
            title="锚定石材浮层"
            trigger={<Button variant="secondary">打开 Popover</Button>}
          >
            {({ close }) => (
              <div style={{ width: 210, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--mason-muted)', lineHeight: 1.5 }}>
                  自动继承父级石材材质与方向性缩放原点。
                </p>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button size="sm" variant="primary" onPress={close}>
                    关闭
                  </Button>
                </div>
              </div>
            )}
          </Popover>
          <Tooltip content="黑曜石硬件提示胶囊" shortcut={['⌘', 'K']} placement="top">
            <IconButton label="查看提示" variant="outline" size="md">
              <Sparkles size={15} />
            </IconButton>
          </Tooltip>
        </div>
      ),
    },
    {
      id: 'overlays',
      name: 'Dialog & Drawer',
      caption: '模态窗与抽屉',
      category: 'overlays',
      render: () => <OverlaysSpecimen presetName={preset.name} />,
    },
    {
      id: 'code-slab',
      name: 'CodeSlab',
      caption: '恒暗黑曜石代码',
      category: 'overlays',
      render: () => (
        <div className="ms-demo-full">
          <CodeSlab
            title="stone.tsx"
            language="tsx"
            code={`<StoneCard stone="${stone}">\n  <Button size="sm">Save</Button>\n</StoneCard>`}
          />
        </div>
      ),
    },
    {
      id: 'split-pane',
      name: 'SplitPane',
      caption: '120Hz 拖拽分栏',
      category: 'layout',
      render: () => <SplitPaneSpecimen />,
    },
    {
      id: 'stack-grid',
      name: 'Stack & Grid',
      caption: '堆叠与 Bento 栅格',
      category: 'layout',
      render: () => <StackGridSpecimen />,
    },
    {
      id: 'panel-header',
      name: 'Panel & PageHeader',
      caption: '石材面板与页头',
      category: 'layout',
      render: () => <PanelHeaderSpecimen />,
    },
    {
      id: 'scroll-area',
      name: 'ScrollArea',
      caption: '光学渐隐滚动区',
      category: 'layout',
      render: () => <ScrollAreaSpecimen />,
    },
    {
      id: 'app-shell',
      name: 'AppShell',
      caption: '三栏工作台骨架',
      category: 'layout',
      render: () => <AppShellSpecimen />,
    },
    {
      id: 'container-section',
      name: 'Container & Section',
      caption: '定宽容器与分区',
      category: 'layout',
      render: () => <ContainerSectionSpecimen />,
    },
    ],
    [preset.name, stone],
  );

  const term = query.trim().toLowerCase();
  const visibleCells = useMemo(() => cells.filter((cell) =>
    (category === 'all' || cell.category === category) &&
    `${cell.name} ${cell.caption} ${cell.id}`.toLowerCase().includes(term)
  ), [category, cells, term]);

  return (
    <section className="ms-gallery" aria-label="组件展厅">
      <div className="ms-gallery-bar">
        <div className="ms-gallery-meta">
          <span className="mason-stone-led" aria-hidden="true" />
          <strong>{preset.name}</strong>
          <span className="ms-gallery-count" role="status">{visibleCells.length} 组示例</span>
        </div>

        <div className="ms-gallery-tools">
          <SearchField aria-label="查找组件" placeholder="查找组件" size="sm" value={query} onChange={setQuery} />
          <SegmentedControl className="ms-gallery-categories" size="sm" ariaLabel="按分类筛选组件"
            value={category} onChange={setCategory} options={categories} />
          <SelectField
            className="ms-gallery-category-select"
            size="sm"
            aria-label="按分类筛选组件"
            options={categoryOptions}
            value={category}
            onChange={(next) => setCategory(next as CategoryId)}
          />
        </div>
      </div>

      <MasonSurfaceProvider stone={stone}>
        {visibleCells.length === 0 && (
          <div className="ms-gallery-empty">
            <p>没有找到匹配的组件</p>
            <Button size="sm" variant="outline" onPress={() => { setQuery(''); setCategory('all'); }}>清除筛选</Button>
          </div>
        )}
        <div className="ms-grid" style={gridStyle}>
          {visibleCells.map((cell, index) => (
            <SpecimenCard
              key={cell.id}
              cell={cell}
              index={index}
              stone={stone}
              cellTheme={cellTheme}
              hasBakedTex={Boolean(bakedStoneUrl)}
              eager={category !== 'all' || Boolean(term) || index < 6}
              reducedMotion={reducedMotion || Boolean(term) || (category === 'all' && index >= 6)}
            />
          ))}
        </div>
      </MasonSurfaceProvider>
    </section>
  );
}
