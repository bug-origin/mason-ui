import { lazy, useMemo, useState } from 'react';
import {
  Box,
  FileImage,
  Flame,
  Grid2X2,
  Layers,
  Lock,
  Ruler,
  ScanLine,
  Sparkles,
  Waves,
} from 'lucide-react';
import {
  AvatarGroup,
  Checkbox,
  CheckboxGroup,
  ComboBox,
  ListBox,
  ProgressCircle,
  SearchField,
  Slider,
  Table,
  ToggleButton,
  ToggleButtonGroup,
  type SelectOption,
  type TableColumn,
} from '../src';

const DateSpecimen = lazy(() => import('./DateSpecimen'));

const finishes: SelectOption[] = [
  {
    value: 'honed',
    label: '细磨',
    description: '哑光面，保留天然纹理',
    icon: <Layers size={15} />,
  },
  { value: 'brushed', label: '拉丝', description: '沿纹路梳理出细线', icon: <Waves size={15} /> },
  { value: 'polished', label: '镜面', description: '高光抛光', icon: <Sparkles size={15} /> },
  { value: 'flamed', label: '火烧', description: '等待样本', icon: <Flame size={15} />, disabled: true },
];

const files: SelectOption[] = [
  { value: 'drawing', label: '加工图纸', description: '平面与剖面', icon: <Ruler size={15} /> },
  {
    value: 'texture',
    label: '材质贴图',
    description: '色彩与粗糙度',
    icon: <FileImage size={15} />,
  },
  { value: 'model', label: '三维模型', description: '装配与倒角', icon: <Box size={15} /> },
];

const samples = [
  { id: 'BA-04', stone: '玄武岩', thickness: 18 },
  { id: 'LI-12', stone: '石灰岩', thickness: 12 },
  { id: 'SL-07', stone: '板岩', thickness: 24 },
];

const columns: TableColumn<(typeof samples)[number]>[] = [
  { id: 'stone', label: '石样', render: (row) => row.stone },
  { id: 'batch', label: '批次', render: (row) => row.id, sortValue: (row) => row.id },
  {
    id: 'thickness',
    label: '厚度',
    render: (row) => `${row.thickness} mm`,
    sortValue: (row) => row.thickness,
    align: 'end',
  },
];

function SampleTable() {
  const [query, setQuery] = useState('');
  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return samples.filter((row) => `${row.stone} ${row.id}`.toLowerCase().includes(term));
  }, [query]);
  return (
    <div className="ms-demo-full ms-demo-stack">
      <SearchField
        aria-label="查找石样"
        placeholder="搜索石样或批次"
        size="sm"
        value={query}
        onChange={setQuery}
      />
      <Table
        aria-label="石样档案"
        columns={columns}
        rows={rows}
        selectionMode="single"
        emptyText="没有匹配的石样"
      />
    </div>
  );
}

function PolishingProgress() {
  const [progress, setProgress] = useState(68);
  return (
    <div className="ms-demo-full ms-demo-stack">
      <ProgressCircle aria-label="打磨进度" value={progress} size="lg" />
      <Slider label="打磨完成度" value={progress} onChange={setProgress} />
    </div>
  );
}

export const catalogSpecimens = [
  {
    id: 'combo-box',
    name: 'ComboBox',
    caption: '输入筛选与键盘选择',
    category: 'forms',
    render: () => (
      <div className="ms-demo-full">
        <ComboBox label="表面处理" placeholder="输入或选择工艺" options={finishes} />
      </div>
    ),
  },
  {
    id: 'list-box',
    name: 'ListBox',
    caption: '多选交付清单',
    category: 'collections',
    render: () => (
      <div className="ms-demo-full">
        <ListBox
          label="交付文件"
          options={files}
          selectionMode="multiple"
          defaultSelectedKeys={['drawing']}
        />
      </div>
    ),
  },
  {
    id: 'table',
    name: 'Table & SearchField',
    caption: '查找石样与列排序',
    category: 'collections',
    render: () => <SampleTable />,
  },
  {
    id: 'calendar',
    name: 'Calendar & DateField',
    caption: '日历与分段日期输入',
    category: 'dates',
    render: () => <DateSpecimen kind="date" />,
  },
  {
    id: 'range-calendar',
    name: 'RangeCalendar & DateRangePicker',
    caption: '连续区间选择',
    category: 'dates',
    render: () => <DateSpecimen kind="range" />,
  },
  {
    id: 'date-picker',
    name: 'DatePicker & TimeField',
    caption: '预约日期与时间',
    category: 'dates',
    render: () => <DateSpecimen kind="appointment" />,
  },
  {
    id: 'checkbox-group',
    name: 'CheckboxGroup',
    caption: '分组勾选',
    category: 'tactile',
    render: () => (
      <div className="ms-demo-full">
        <CheckboxGroup label="检验项目" defaultValue={['edge']}>
          <Checkbox value="edge" label="边缘倒角" />
          <Checkbox value="surface" label="表面平整度" />
          <Checkbox value="gloss" label="光泽一致性" />
        </CheckboxGroup>
      </div>
    ),
  },
  {
    id: 'toggle-button',
    name: 'ToggleButton & ToggleButtonGroup',
    caption: '锁定与多选',
    category: 'tactile',
    render: () => (
      <div className="ms-demo-col">
        <ToggleButtonGroup
          aria-label="显示图层"
          selectionMode="multiple"
          defaultSelectedKeys={['grid']}
        >
          <ToggleButton id="grid" size="sm">
            <Grid2X2 size={14} />
            网格
          </ToggleButton>
          <ToggleButton id="outline" size="sm">
            <ScanLine size={14} />
            轮廓
          </ToggleButton>
        </ToggleButtonGroup>
        <ToggleButton size="sm">
          <Lock size={13} />
          锁定视图
        </ToggleButton>
      </div>
    ),
  },
  {
    id: 'progress-circle',
    name: 'ProgressCircle',
    caption: '环形进度',
    category: 'feedback',
    render: () => <PolishingProgress />,
  },
  {
    id: 'avatar-group',
    name: 'AvatarGroup',
    caption: '协作成员与溢出名单',
    category: 'collections',
    render: () => (
      <AvatarGroup
        label="评审成员"
        max={3}
        size="lg"
        members={[
          { id: 'lin', name: '林岚' },
          { id: 'zhou', name: '周砚' },
          { id: 'xu', name: '许棠' },
          { id: 'gu', name: '顾青' },
          { id: 'bai', name: '白予' },
        ]}
      />
    ),
  },
] as const;
