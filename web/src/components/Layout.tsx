import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ElementType,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import {
  cn,
  mergeRefs,
  slotClass,
  useCarvedPointerLightRef,
  type SlotClassNames,
} from '../core';

export type MasonSpace = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type MasonAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
export type MasonJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
export type MasonContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';
export type MasonGridColumns = 1 | 2 | 3 | 4 | 5 | 6;
export type MasonSectionSurface = 'none' | 'plate' | 'well' | 'subtle';
export type MasonPanelVariant = 'sheet' | 'carved' | 'flush';

const SPACE_VAR_MAP: Record<MasonSpace, string> = {
  none: '0px',
  xs: 'var(--mason-space-xs, 4px)',
  sm: 'var(--mason-space-sm, 8px)',
  md: 'var(--mason-space-md, 14px)',
  lg: 'var(--mason-space-lg, 20px)',
  xl: 'var(--mason-space-xl, 28px)',
  '2xl': 'var(--mason-space-2xl, 40px)',
};

const ALIGN_MAP: Record<MasonAlign, CSSProperties['alignItems']> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  stretch: 'stretch',
  baseline: 'baseline',
};

const JUSTIFY_MAP: Record<MasonJustify, CSSProperties['justifyContent']> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly',
};

const CONTAINER_SIZE_CLASS: Record<MasonContainerSize, string> = {
  sm: 'mason-container--sm max-w-[640px]',
  md: 'mason-container--md max-w-[860px]',
  lg: 'mason-container--lg max-w-[1120px]',
  xl: 'mason-container--xl max-w-[1360px]',
  full: 'mason-container--full max-w-none',
};

const CONTAINER_GUTTER_CLASS: Record<'none' | 'sm' | 'md' | 'lg', string> = {
  none: 'mason-container-gutter--none px-0',
  sm: 'mason-container-gutter--sm px-3',
  md: 'mason-container-gutter--md px-[clamp(16px,3vw,28px)]',
  lg: 'mason-container-gutter--lg px-[clamp(20px,4vw,44px)]',
};

const SECTION_SURFACE_CLASS: Record<MasonSectionSurface, string> = {
  none: '',
  plate: 'mason-section--plate relative px-[18px] py-4 rounded-[15px] mason-depth-morph',
  well: 'mason-section--well relative px-[18px] py-4 rounded-[15px] mason-depth-morph mason-is-carved',
  subtle:
    'mason-section--subtle px-[18px] py-4 rounded-[15px] bg-mason-well-soft border-[1.5px] border-mason-border',
};

const PANEL_VARIANT_CLASS: Record<MasonPanelVariant, string> = {
  sheet: 'mason-panel--sheet mason-depth-morph',
  carved: 'mason-panel--carved mason-depth-morph mason-is-carved',
  flush: 'mason-panel--flush bg-mason-well-soft border border-mason-border',
};

/* --- Stack / VStack / HStack --- */

export interface StackProps<T extends ElementType = 'div'> {
  as?: T;
  direction?: 'vertical' | 'horizontal';
  gap?: MasonSpace;
  align?: MasonAlign;
  justify?: MasonJustify;
  wrap?: boolean;
  /** Inserts subtle CNC-etched stone hairlines between adjacent children. */
  divided?: boolean;
  /** Expands stack to occupy full width (`100%`). */
  fullWidth?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

function StackInner<T extends ElementType = 'div'>(
  {
    as,
    direction = 'vertical',
    gap = 'md',
    align,
    justify,
    wrap = false,
    divided = false,
    fullWidth = false,
    className,
    style,
    children,
    ...props
  }: StackProps<T> & Omit<ComponentPropsWithoutRef<T>, keyof StackProps<T>>,
  ref: Ref<HTMLElement>,
) {
  const Component = (as ?? 'div') as ElementType;
  const mergedStyle: CSSProperties = {
    '--mason-stack-gap': SPACE_VAR_MAP[gap],
    ...(align ? { alignItems: ALIGN_MAP[align] } : null),
    ...(justify ? { justifyContent: JUSTIFY_MAP[justify] } : null),
    ...style,
  } as CSSProperties;

  return (
    <Component
      ref={ref}
      data-slot="stack"
      data-direction={direction}
      data-divided={divided ? '' : undefined}
      className={cn(
        'mason-stack flex min-w-0 gap-[var(--mason-stack-gap,14px)]',
        direction === 'vertical'
          ? 'mason-stack--vertical flex-col'
          : 'mason-stack--horizontal flex-row',
        wrap && 'mason-stack--wrap flex-wrap',
        divided && 'mason-stack--divided',
        fullWidth && 'mason-stack--full w-full',
        className,
      )}
      style={mergedStyle}
      {...props}
    >
      {children}
    </Component>
  );
}

export const Stack = forwardRef(StackInner) as <T extends ElementType = 'div'>(
  props: StackProps<T> &
    Omit<ComponentPropsWithoutRef<T>, keyof StackProps<T>> & { ref?: Ref<HTMLElement> },
) => ReactElement;

export type DirectionalStackProps<T extends ElementType = 'div'> = Omit<StackProps<T>, 'direction'>;

function VStackInner<T extends ElementType = 'div'>(
  props: DirectionalStackProps<T> & Omit<ComponentPropsWithoutRef<T>, keyof DirectionalStackProps<T>>,
  ref: Ref<HTMLElement>,
) {
  return <Stack ref={ref} direction="vertical" {...(props as StackProps)} />;
}

export const VStack = forwardRef(VStackInner) as <T extends ElementType = 'div'>(
  props: DirectionalStackProps<T> &
    Omit<ComponentPropsWithoutRef<T>, keyof DirectionalStackProps<T>> & { ref?: Ref<HTMLElement> },
) => ReactElement;

function HStackInner<T extends ElementType = 'div'>(
  props: DirectionalStackProps<T> & Omit<ComponentPropsWithoutRef<T>, keyof DirectionalStackProps<T>>,
  ref: Ref<HTMLElement>,
) {
  return <Stack ref={ref} direction="horizontal" align="center" {...(props as StackProps)} />;
}

export const HStack = forwardRef(HStackInner) as <T extends ElementType = 'div'>(
  props: DirectionalStackProps<T> &
    Omit<ComponentPropsWithoutRef<T>, keyof DirectionalStackProps<T>> & { ref?: Ref<HTMLElement> },
) => ReactElement;

/* --- Cluster (Wrapping Inline Action / Chip Row) --- */

export interface ClusterProps<T extends ElementType = 'div'> {
  as?: T;
  gap?: MasonSpace;
  align?: MasonAlign;
  justify?: MasonJustify;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

function ClusterInner<T extends ElementType = 'div'>(
  {
    as,
    gap = 'sm',
    align = 'center',
    justify = 'start',
    className,
    style,
    children,
    ...props
  }: ClusterProps<T> & Omit<ComponentPropsWithoutRef<T>, keyof ClusterProps<T>>,
  ref: Ref<HTMLElement>,
) {
  const Component = (as ?? 'div') as ElementType;
  const mergedStyle: CSSProperties = {
    '--mason-cluster-gap': SPACE_VAR_MAP[gap],
    alignItems: ALIGN_MAP[align],
    justifyContent: JUSTIFY_MAP[justify],
    ...style,
  } as CSSProperties;

  return (
    <Component
      ref={ref}
      data-slot="cluster"
      className={cn(
        'mason-cluster flex flex-wrap min-w-0 gap-[var(--mason-cluster-gap,8px)]',
        className,
      )}
      style={mergedStyle}
      {...props}
    >
      {children}
    </Component>
  );
}

export const Cluster = forwardRef(ClusterInner) as <T extends ElementType = 'div'>(
  props: ClusterProps<T> &
    Omit<ComponentPropsWithoutRef<T>, keyof ClusterProps<T>> & { ref?: Ref<HTMLElement> },
) => ReactElement;

/* --- Spacer --- */

export interface SpacerProps extends ComponentPropsWithoutRef<'div'> {
  /** Optional fixed spacing token; omit to behave as a flexible `flex: 1` spacer. */
  size?: Exclude<MasonSpace, 'none'>;
  axis?: 'horizontal' | 'vertical' | 'both';
}

export const Spacer = forwardRef<HTMLDivElement, SpacerProps>(function Spacer(
  { size, axis = 'both', className, style, ...props },
  ref,
) {
  const dim = size ? SPACE_VAR_MAP[size] : undefined;
  const mergedStyle: CSSProperties = size
    ? {
        width: axis === 'vertical' ? 0 : dim,
        height: axis === 'horizontal' ? 0 : dim,
        flexShrink: 0,
        ...style,
      }
    : { flex: 1, minWidth: 0, minHeight: 0, ...style };

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="spacer"
      className={cn('mason-spacer', className)}
      style={mergedStyle}
      {...props}
    />
  );
});

/* --- Container --- */

export interface ContainerProps<T extends ElementType = 'div'> {
  as?: T;
  size?: MasonContainerSize;
  gutter?: 'none' | 'sm' | 'md' | 'lg';
  centered?: boolean;
  className?: string;
  children?: ReactNode;
}

function ContainerInner<T extends ElementType = 'div'>(
  {
    as,
    size = 'lg',
    gutter = 'md',
    centered = true,
    className,
    children,
    ...props
  }: ContainerProps<T> & Omit<ComponentPropsWithoutRef<T>, keyof ContainerProps<T>>,
  ref: Ref<HTMLElement>,
) {
  const Component = (as ?? 'div') as ElementType;
  return (
    <Component
      ref={ref}
      data-slot="container"
      data-size={size}
      className={cn(
        'mason-container w-full min-w-0',
        CONTAINER_SIZE_CLASS[size],
        CONTAINER_GUTTER_CLASS[gutter],
        centered && 'mason-container--centered mx-auto',
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

export const Container = forwardRef(ContainerInner) as <T extends ElementType = 'div'>(
  props: ContainerProps<T> &
    Omit<ComponentPropsWithoutRef<T>, keyof ContainerProps<T>> & { ref?: Ref<HTMLElement> },
) => ReactElement;

/* --- Grid & GridItem (Fixed Columns or Fluid Auto-Fit Bento Grid) --- */

export interface GridProps<T extends ElementType = 'div'> {
  as?: T;
  /** Fixed column count (1–6). Ignored when `minItemWidth` is provided. */
  columns?: MasonGridColumns;
  /** Enables intrinsic responsive `repeat(auto-fit, minmax(min(minItemWidth, 100%), 1fr))`. */
  minItemWidth?: string | number;
  gap?: MasonSpace;
  align?: MasonAlign;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

function GridInner<T extends ElementType = 'div'>(
  {
    as,
    columns = 2,
    minItemWidth,
    gap = 'md',
    align,
    className,
    style,
    children,
    ...props
  }: GridProps<T> & Omit<ComponentPropsWithoutRef<T>, keyof GridProps<T>>,
  ref: Ref<HTMLElement>,
) {
  const Component = (as ?? 'div') as ElementType;
  const minWidthStr =
    typeof minItemWidth === 'number' ? `${minItemWidth}px` : minItemWidth;

  const mergedStyle = {
    '--mason-grid-gap': SPACE_VAR_MAP[gap],
    ...(minWidthStr
      ? { '--mason-grid-min': minWidthStr }
      : { '--mason-grid-cols': String(columns) }),
    ...(align ? { alignItems: ALIGN_MAP[align] } : null),
    ...style,
  } as CSSProperties & Record<string, string | number | undefined>;

  return (
    <Component
      ref={ref}
      data-slot="grid"
      data-mode={minWidthStr ? 'auto-fit' : 'fixed'}
      className={cn(
        'mason-grid grid min-w-0 gap-[var(--mason-grid-gap,14px)]',
        minWidthStr ? 'mason-grid--auto' : `mason-grid--cols-${columns}`,
        className,
      )}
      style={mergedStyle}
      {...props}
    >
      {children}
    </Component>
  );
}

export const Grid = forwardRef(GridInner) as <T extends ElementType = 'div'>(
  props: GridProps<T> &
    Omit<ComponentPropsWithoutRef<T>, keyof GridProps<T>> & { ref?: Ref<HTMLElement> },
) => ReactElement;

export interface GridItemProps<T extends ElementType = 'div'> {
  as?: T;
  colSpan?: number | 'full';
  rowSpan?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

function GridItemInner<T extends ElementType = 'div'>(
  {
    as,
    colSpan,
    rowSpan,
    className,
    style,
    children,
    ...props
  }: GridItemProps<T> & Omit<ComponentPropsWithoutRef<T>, keyof GridItemProps<T>>,
  ref: Ref<HTMLElement>,
) {
  const Component = (as ?? 'div') as ElementType;
  const mergedStyle: CSSProperties = {
    ...(colSpan === 'full'
      ? { gridColumn: '1 / -1' }
      : typeof colSpan === 'number'
        ? { gridColumn: `span ${colSpan} / span ${colSpan}` }
        : null),
    ...(typeof rowSpan === 'number'
      ? { gridRow: `span ${rowSpan} / span ${rowSpan}` }
      : null),
    ...style,
  };

  return (
    <Component
      ref={ref}
      data-slot="grid-item"
      className={cn('mason-grid-item min-w-0', className)}
      style={mergedStyle}
      {...props}
    >
      {children}
    </Component>
  );
}

export const GridItem = forwardRef(GridItemInner) as <T extends ElementType = 'div'>(
  props: GridItemProps<T> &
    Omit<ComponentPropsWithoutRef<T>, keyof GridItemProps<T>> & { ref?: Ref<HTMLElement> },
) => ReactElement;

/* --- PageHeader (Architectural View Header with Carved Icon Socket & Etched Seam) --- */

export type PageHeaderSlot =
  | 'root'
  | 'main'
  | 'icon'
  | 'copy'
  | 'eyebrow'
  | 'title'
  | 'description'
  | 'actions';

export interface PageHeaderProps extends Omit<ComponentPropsWithoutRef<'header'>, 'title'> {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  bordered?: boolean;
  sticky?: boolean;
  compact?: boolean;
  classNames?: SlotClassNames<PageHeaderSlot>;
}

export const PageHeader = forwardRef<HTMLElement, PageHeaderProps>(function PageHeader(
  {
    eyebrow,
    title,
    description,
    icon,
    actions,
    bordered = true,
    sticky = false,
    compact = false,
    className,
    classNames,
    ...props
  },
  ref,
) {
  return (
    <header
      ref={ref}
      data-slot="page-header"
      data-bordered={bordered ? '' : undefined}
      data-sticky={sticky ? '' : undefined}
      className={cn(
        'mason-page-header flex items-center justify-between min-w-0',
        compact ? 'mason-page-header--compact py-2.5 gap-3' : 'py-4 gap-4',
        bordered && 'mason-page-header--bordered mason-seam-b',
        sticky &&
          'mason-page-header--sticky sticky top-0 z-20 px-5 bg-[var(--mason-header-bg)] backdrop-blur-[14px] backdrop-saturate-[1.12]',
        classNames?.root,
        className,
      )}
      {...props}
    >
      <div
        data-slot="main"
        className={slotClass(
          'mason-page-header-main flex items-center gap-3 min-w-0 flex-1',
          classNames,
          'main',
        )}
      >
        {icon && (
          <span
            data-slot="icon"
            className={slotClass(
              cn(
                'mason-page-header-icon inline-grid place-items-center shrink-0 text-mason-ink mason-carved',
                compact ? 'size-[30px] rounded-mason-sm' : 'size-9 rounded-mason-md',
              ),
              classNames,
              'icon',
            )}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        <div
          data-slot="copy"
          className={slotClass(
            'mason-page-header-copy flex flex-col gap-0.5 min-w-0',
            classNames,
            'copy',
          )}
        >
          {eyebrow && (
            <div
              data-slot="eyebrow"
              className={slotClass(
                'mason-page-header-eyebrow text-[11px] font-semibold tracking-[0.04em] uppercase text-mason-muted leading-[1.2]',
                classNames,
                'eyebrow',
              )}
            >
              {eyebrow}
            </div>
          )}
          <h2
            data-slot="title"
            className={slotClass(
              cn(
                'mason-page-header-title m-0 font-mason-display font-semibold tracking-[-0.022em] leading-[1.28] text-mason-ink truncate',
                compact ? 'text-[14.5px]' : 'text-[17px]',
              ),
              classNames,
              'title',
            )}
          >
            {title}
          </h2>
          {description && (
            <p
              data-slot="description"
              className={slotClass(
                'mason-page-header-desc mt-0.5 mb-0 text-[12px] leading-[1.45] text-mason-muted',
                classNames,
                'description',
              )}
            >
              {description}
            </p>
          )}
        </div>
      </div>
      {actions && (
        <div
          data-slot="actions"
          className={slotClass(
            'mason-page-header-actions inline-flex items-center gap-2 shrink-0',
            classNames,
            'actions',
          )}
        >
          {actions}
        </div>
      )}
    </header>
  );
});

/* --- Section (Structured Content Region with Optional Stone Surface) --- */

export type SectionSlot = 'root' | 'header' | 'copy' | 'title' | 'description' | 'actions' | 'body';

export interface SectionProps extends Omit<ComponentPropsWithoutRef<'section'>, 'title'> {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  surface?: MasonSectionSurface;
  gap?: MasonSpace;
  classNames?: SlotClassNames<SectionSlot>;
}

export const Section = forwardRef<HTMLElement, SectionProps>(function Section(
  {
    title,
    description,
    actions,
    surface = 'none',
    gap = 'md',
    className,
    classNames,
    style,
    children,
    ...props
  },
  ref,
) {
  const depth =
    surface === 'well' ? 'carved' : surface === 'plate' ? 'raised' : 'flush';
  const sectionLightRef = useCarvedPointerLightRef<HTMLElement>({
    trackFocus: false,
    restEdge: 'top',
    disabled: surface !== 'plate' && surface !== 'well',
  });

  return (
    <section
      ref={mergeRefs(sectionLightRef, ref)}
      data-slot="section"
      data-surface={surface}
      data-mason-depth={depth}
      className={cn(
        'mason-section flex flex-col min-w-0 gap-[var(--mason-section-gap,14px)]',
        SECTION_SURFACE_CLASS[surface],
        classNames?.root,
        className,
      )}
      style={{ '--mason-section-gap': SPACE_VAR_MAP[gap], ...style } as CSSProperties}
      {...props}
    >
      {(title || description || actions) && (
        <div
          data-slot="header"
          className={slotClass(
            'mason-section-header flex items-start justify-between gap-3 min-w-0',
            classNames,
            'header',
          )}
        >
          <div
            data-slot="copy"
            className={slotClass(
              'mason-section-copy flex flex-col gap-0.5 min-w-0',
              classNames,
              'copy',
            )}
          >
            {title && (
              <h3
                data-slot="title"
                className={slotClass(
                  'mason-section-title m-0 text-[13.5px] font-semibold tracking-[-0.014em] text-mason-ink',
                  classNames,
                  'title',
                )}
              >
                {title}
              </h3>
            )}
            {description && (
              <p
                data-slot="description"
                className={slotClass(
                  'mason-section-desc m-0 text-[12px] text-mason-muted leading-[1.45]',
                  classNames,
                  'description',
                )}
              >
                {description}
              </p>
            )}
          </div>
          {actions && (
            <div
              data-slot="actions"
              className={slotClass(
                'mason-section-actions inline-flex items-center gap-2 shrink-0',
                classNames,
                'actions',
              )}
            >
              {actions}
            </div>
          )}
        </div>
      )}
      <div data-slot="body" className={slotClass('mason-section-body min-w-0', classNames, 'body')}>
        {children}
      </div>
    </section>
  );
});

/* --- Panel (Compound Architectural Stone Panel Matching Refined Dialog/Drawer Craft) --- */

export type PanelSlot = 'root' | 'header' | 'copy' | 'title' | 'subtitle' | 'actions' | 'body' | 'footer';

export interface PanelProps extends Omit<ComponentPropsWithoutRef<'section'>, 'title'> {
  variant?: MasonPanelVariant;
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  classNames?: SlotClassNames<PanelSlot>;
}

export const PanelHeader = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(
  function PanelHeader({ className, children, ...props }, ref) {
    return (
      <div
        ref={ref}
        data-slot="header"
        className={cn(
          'mason-panel-header flex items-center justify-between gap-3 px-4 py-[13px] mason-seam-b shrink-0',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);

export const PanelBody = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(
  function PanelBody({ className, children, ...props }, ref) {
    return (
      <div
        ref={ref}
        data-slot="body"
        className={cn('mason-panel-body flex-1 min-h-0 min-w-0', className)}
        {...props}
      >
        {children}
      </div>
    );
  },
);

export const PanelFooter = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(
  function PanelFooter({ className, children, ...props }, ref) {
    return (
      <div
        ref={ref}
        data-slot="footer"
        className={cn(
          'mason-panel-footer flex items-center justify-between gap-2.5 px-4 py-2.5 mason-seam-t bg-[var(--mason-sheet-footer-bg,transparent)] shrink-0',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);

const PanelBase = forwardRef<HTMLElement, PanelProps>(function PanelBase(
  {
    variant = 'sheet',
    title,
    subtitle,
    actions,
    footer,
    padding = 'md',
    className,
    classNames,
    children,
    ...props
  },
  ref,
) {
  const depth = variant === 'carved' ? 'carved' : variant === 'sheet' ? 'raised' : 'flush';
  const hasStructuredHeader = Boolean(title || subtitle || actions);
  const panelLightRef = useCarvedPointerLightRef<HTMLElement>({
    trackFocus: false,
    restEdge: 'top',
    disabled: variant === 'flush',
  });

  return (
    <section
      ref={mergeRefs(panelLightRef, ref)}
      data-slot="panel"
      data-variant={variant}
      data-mason-depth={depth}
      className={cn(
        'mason-panel relative flex flex-col rounded-[16px] text-mason-ink overflow-hidden [contain:layout_style] min-w-0',
        PANEL_VARIANT_CLASS[variant],
        `mason-panel-pad--${padding}`,
        classNames?.root,
        className,
      )}
      {...props}
    >
      {hasStructuredHeader && (
        <div
          data-slot="header"
          className={slotClass(
            'mason-panel-header flex items-center justify-between gap-3 px-4 py-[13px] mason-seam-b shrink-0',
            classNames,
            'header',
          )}
        >
          <div
            data-slot="copy"
            className={slotClass(
              'mason-panel-copy flex flex-col gap-0.5 min-w-0',
              classNames,
              'copy',
            )}
          >
            {title && (
              <h3
                data-slot="title"
                className={slotClass(
                  'mason-panel-title m-0 text-[13px] font-semibold tracking-[-0.012em] text-mason-ink leading-[1.3]',
                  classNames,
                  'title',
                )}
              >
                {title}
              </h3>
            )}
            {subtitle && (
              <p
                data-slot="subtitle"
                className={slotClass(
                  'mason-panel-subtitle m-0 text-[11.5px] text-mason-muted leading-[1.4]',
                  classNames,
                  'subtitle',
                )}
              >
                {subtitle}
              </p>
            )}
          </div>
          {actions && (
            <div
              data-slot="actions"
              className={slotClass(
                'mason-panel-actions inline-flex items-center gap-1.5 shrink-0',
                classNames,
                'actions',
              )}
            >
              {actions}
            </div>
          )}
        </div>
      )}
      {hasStructuredHeader || footer ? (
        <div
          data-slot="body"
          className={slotClass(
            'mason-panel-body flex-1 min-h-0 min-w-0',
            classNames,
            'body',
          )}
        >
          {children}
        </div>
      ) : (
        children
      )}
      {footer && (
        <div
          data-slot="footer"
          className={slotClass(
            'mason-panel-footer flex items-center justify-between gap-2.5 px-4 py-2.5 mason-seam-t bg-[var(--mason-sheet-footer-bg,transparent)] shrink-0',
            classNames,
            'footer',
          )}
        >
          {footer}
        </div>
      )}
    </section>
  );
});

export const Panel = Object.assign(PanelBase, {
  Header: PanelHeader,
  Body: PanelBody,
  Footer: PanelFooter,
});
