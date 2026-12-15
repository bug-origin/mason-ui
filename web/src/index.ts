// Core Architecture: Variants Engine, Surface Context, i18n, Stone Registry & Shared Floating Overlay Primitive
export {
  cn,
  slotClass,
  assignRef,
  mergeRefs,
  createVariants,
  createSlotVariants,
  MasonLocaleProvider,
  useMasonLocale,
  useMasonMessages,
  resolveMasonMessages,
  masonMessagesZhCN,
  masonMessagesEnUS,
  registerMasonStone,
  unregisterMasonStone,
  getMasonStoneDefinition,
  listMasonStones,
  subscribeMasonStones,
  useMasonStones,
  getCustomStonesStyleText,
  MasonSurfaceProvider,
  useMasonSurface,
  getMasonSurfaceAttributes,
  MasonOverlayPopover,
  attachCarvedPointerLight,
  useCarvedPointerLight,
  useCarvedPointerLightRef,
  getPointerLightMetrics,
  type ClassValue,
  type SlotClassNames,
  type VariantSchema,
  type VariantSelection,
  type VariantConfig,
  type CompoundVariantRule,
  type SlotMap,
  type SlotVariantSchema,
  type SlotVariantConfig,
  type MasonLocale,
  type MasonMessages,
  type MasonLocaleProviderProps,
  type MasonStoneDefinition,
  type MasonSurfaceTheme,
  type MasonSurfaceContextValue,
  type MasonSurfaceProviderProps,
  type MasonOverlayPopoverProps,
  type AttachCarvedPointerLightOptions,
  type AttachedPointerLightHandle,
  type MasonLightRestEdge,
  type PointerLightMetrics,
  type UseCarvedPointerLightOptions,
} from './core';

// Foundation: Theme Engine & Compositor-Safe Motion Choreography
export {
  configureMasonTheme,
  getMasonThemePreference,
  getMasonStoneFinish,
  getSystemColorScheme,
  resolveMasonTheme,
  setMasonTheme,
  setMasonStoneFinish,
  toggleMasonTheme,
  useMasonTheme,
  useMasonStone,
  MASON_THEME_INIT_SCRIPT,
  type MasonResolvedTheme,
  type MasonStoneTheme,
  type MasonThemeConfig,
  type MasonThemePreference,
} from './theme';

export {
  masonEaseOut,
  masonEasePanel,
  masonEaseInOut,
  masonEaseSoft,
  masonSpringStone,
  masonSpringCeramic,
  masonSpringDetent,
  masonSpringSheet,
  masonSpringPill,
  masonSpringIndicator,
  masonSpringSnappy,
  masonBackdrop,
  masonViewSwap,
  masonPanelTab,
  masonInspectorDrawer,
  masonPopover,
  masonModal,
  masonCardArrive,
  masonSearchBar,
  masonToast,
  masonAccordionBody,
  masonStaggerDelay,
  useReducedMotionPreference,
} from './motion';

export {
  MasonStagePresence,
  MasonReveal,
  MasonNumber,
  type MasonStagePresenceProps,
  type MasonRevealProps,
  type MasonNumberProps,
} from './components/MotionPrimitives';

// Provider
export { MasonProvider, type MasonProviderProps } from './components/MasonProvider';

// Core Primitives & Compound Components
export {
  Button,
  IconButton,
  buttonVariants,
  type ButtonProps,
  type IconButtonProps,
  type MasonButtonSize,
  type MasonButtonVariant,
} from './components/Button';

export {
  Surface,
  ObsidianSlab,
  CoveWell,
  StoneCard,
  surfaceVariants,
  isLightStoneFinish,
  type SurfaceProps,
  type StoneCardProps,
  type StoneCardSlot,
  type MasonStoneFinish,
  type MasonSurfaceVariant,
  type MasonRadius,
  type MasonPadding,
} from './components/Surface';

export { Switch, type SwitchProps, type SwitchSlot } from './components/Switch';
export { Checkbox, type CheckboxProps, type CheckboxSlot } from './components/Checkbox';
export {
  RadioGroup,
  Radio,
  type RadioGroupProps,
  type RadioGroupSlot,
  type RadioProps,
  type RadioSlot,
} from './components/RadioGroup';
export { Slider, type SliderProps, type SliderSlot } from './components/Slider';
export { Divider, type DividerProps } from './components/Divider';

export {
  Field,
  Input,
  TextArea,
  TextField,
  Label,
  SelectField,
  Select,
  SelectRoot,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  SelectIndicator,
  SelectPopover,
  SelectListBox,
  SelectItem,
  SelectDescription,
  SelectErrorMessage,
  NativeSelect,
  type MasonControlSize,
  type NativeSelectProps,
  type FieldProps,
  type FieldSlot,
  type InputProps,
  type InputSlot,
  type TextAreaProps,
  type SelectFieldProps,
  type SelectOption,
  type SelectSlot,
  type SelectRootProps,
  type SelectLabelProps,
  type SelectTriggerProps,
  type SelectValueProps,
  type SelectIndicatorProps,
  type SelectPopoverProps,
  type SelectListBoxProps,
  type SelectItemProps,
} from './components/Field';

export {
  Badge,
  StatusBeacon,
  type BadgeProps,
  type StatusBeaconProps,
  type MasonBadgeTone,
  type MasonBeaconStatus,
} from './components/Badge';

export {
  SegmentedControl,
  type SegmentedControlProps,
  type SegmentedControlSlot,
  type SegmentedControlSize,
  type SegmentedOption,
} from './components/SegmentedControl';
export {
  RailNav,
  type RailNavProps,
  type RailNavItem,
  type RailNavSlot,
} from './components/RailNav';
export {
  Toolbar,
  ToolbarGroup,
  ToolbarButton,
  ToolbarSeparator,
  type ToolbarProps,
  type ToolbarGroupProps,
  type ToolbarButtonProps,
  type ToolbarSeparatorProps,
  type ToolbarSize,
  type ToolbarOrientation,
  type ToolbarButtonSlot,
} from './components/Toolbar';
export {
  StepDots,
  Stepper,
  type StepDotsProps,
  type StepDotItem,
  type StepDotsSize,
  type StepDotsSlot,
} from './components/StepDots';

export {
  Tabs,
  TabList,
  Tab,
  TabPanel,
  type TabsProps,
  type TabsSlot,
  type TabListProps,
  type TabProps,
  type TabPanelProps,
  type MasonTabsVariant,
  type MasonTabsSize,
} from './components/Tabs';

export {
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  type DialogProps,
  type DialogSlot,
} from './components/Dialog';
export {
  Drawer,
  type DrawerProps,
  type DrawerSlot,
  type MasonDrawerSide,
} from './components/Drawer';
export { Popover, type PopoverProps, type PopoverSlot } from './components/Popover';
export {
  DropdownMenu,
  Menu,
  MenuRoot,
  MenuPopover,
  MenuContent,
  MenuSection,
  MenuSectionLabel,
  MenuItem,
  MenuSeparator,
  type DropdownMenuProps,
  type DropdownMenuOption,
  type DropdownMenuGroup,
  type MenuSlot,
  type MenuRootProps,
  type MenuPopoverProps,
  type MenuContentProps,
  type MenuSectionProps,
  type MenuItemProps,
} from './components/DropdownMenu';
export { Tooltip, type TooltipProps, type TooltipSlot } from './components/Tooltip';
export {
  Accordion,
  AccordionRoot,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  type AccordionProps,
  type AccordionSlot,
  type AccordionEntry,
  type AccordionItemProps,
  type AccordionTriggerProps,
  type AccordionContentProps,
} from './components/Accordion';
export {
  NumberField,
  type NumberFieldProps,
  type NumberFieldSlot,
} from './components/NumberField';
export {
  TagGroup,
  type TagGroupProps,
  type TagGroupSlot,
  type TagItem,
  type MasonTagTone,
} from './components/TagGroup';
export {
  ProgressBar,
  Spinner,
  type ProgressBarProps,
  type ProgressBarSlot,
  type SpinnerProps,
  type MasonProgressTone,
} from './components/Progress';
export { Alert, type AlertProps, type AlertSlot, type MasonAlertTone } from './components/Alert';
export { Skeleton, type SkeletonProps } from './components/Skeleton';
export {
  Breadcrumbs,
  Pagination,
  type BreadcrumbsProps,
  type BreadcrumbsSlot,
  type BreadcrumbEntry,
  type PaginationProps,
  type PaginationSlot,
} from './components/Navigation';
export {
  toast,
  createToastStore,
  defaultToastStore,
  MasonToastStoreProvider,
  useMasonToastStore,
  useToasts,
  MasonToaster,
  type MasonToastFn,
  type MasonToastStore,
  type MasonToastItem,
  type MasonToastOptions,
  type MasonToastTone,
  type MasonToasterProps,
} from './components/Toast';
export { Kbd, Shortcut, type KbdProps, type ShortcutProps } from './components/Kbd';
export {
  Avatar,
  avatarToneIndex,
  type AvatarProps,
  type MasonAvatarSize,
} from './components/Avatar';
export { EmptyState, type EmptyStateProps } from './components/EmptyState';
export {
  ThemeToggle,
  ThemeModeSelector,
  StoneFinishSelector,
  type ThemeToggleProps,
  type ThemeModeSelectorProps,
  type StoneFinishSelectorProps,
  type ThemeModeOptionCopy,
} from './components/ThemeToggle';

export {
  StoneShaderSurface,
  bakeStoneTexture,
  registerStoneShaderProfile,
  getStoneShaderProfile,
  type StoneShaderSurfaceProps,
  type StoneUniformProfile,
} from './components/StoneShaderSurface';
export { StoneKnob, type StoneKnobProps } from './components/StoneKnob';
export { HoldButton, type HoldButtonProps, type HoldButtonSlot } from './components/HoldButton';
export { StoneMeter, type StoneMeterProps } from './components/StoneMeter';
export { useStoneAudio, type StoneSoundKind } from './audio';

// Layout Architecture Primitives
export {
  Stack,
  VStack,
  HStack,
  Cluster,
  Spacer,
  Container,
  Grid,
  GridItem,
  PageHeader,
  Section,
  Panel,
  PanelHeader,
  PanelBody,
  PanelFooter,
  type MasonSpace,
  type MasonAlign,
  type MasonJustify,
  type MasonContainerSize,
  type MasonGridColumns,
  type MasonSectionSurface,
  type MasonPanelVariant,
  type StackProps,
  type DirectionalStackProps,
  type ClusterProps,
  type SpacerProps,
  type ContainerProps,
  type GridProps,
  type GridItemProps,
  type PageHeaderProps,
  type PageHeaderSlot,
  type SectionProps,
  type SectionSlot,
  type PanelProps,
  type PanelSlot,
} from './components/Layout';
export {
  ScrollArea,
  type ScrollAreaProps,
  type ScrollAreaSlot,
  type MasonScrollOrientation,
} from './components/ScrollArea';
export {
  SplitPane,
  type SplitPaneProps,
  type SplitPaneSlot,
  type MasonSplitOrientation,
} from './components/SplitPane';

export * from './entries/dates';
export * from './entries/collections';
export { SearchField, type SearchFieldProps, type SearchFieldSlot } from './components/SearchField';
export { ComboBox, type ComboBoxProps, type ComboBoxSlot } from './components/ComboBox';
export { CheckboxGroup, type CheckboxGroupProps, type CheckboxGroupSlot } from './components/CheckboxGroup';
export {
  ToggleButton,
  ToggleButtonGroup,
  type ToggleButtonProps,
  type ToggleButtonGroupProps,
  type ToggleButtonSize,
} from './components/ToggleButton';
export { AvatarGroup, type AvatarGroupMember, type AvatarGroupProps, type AvatarGroupSlot } from './components/AvatarGroup';
export { ProgressCircle, type ProgressCircleProps, type ProgressCircleSlot } from './components/ProgressCircle';

// Engineering Workbench Suite
export * from './workbench';
