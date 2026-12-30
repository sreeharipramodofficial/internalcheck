import {
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface JellyRadioItem {
  value: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface JellyRadioProps {
  items: JellyRadioItem[] | string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, index: number) => void;
  chipColor?: string;
  activeColor?: string;
  textColor?: string;
  activeTextColor?: string;
  size?: 'sm' | 'md' | 'lg';
  gap?: number;
  radius?: number;
  swell?: number;
  barge?: number;
  shrink?: number;
  jelly?: number;
  bounce?: number;
  stagger?: number;
  stiffness?: number;
  disabled?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-8 px-3 text-[12px] gap-1.5',
  md: 'h-9 px-3.5 text-[13px] gap-2',
  lg: 'h-11 px-5 text-[14px] gap-2',
};

export default function JellyRadio({
  items,
  value,
  defaultValue,
  onChange,
  chipColor = '#1c1c1e',
  activeColor = '#f5f5f5',
  textColor = '#f5f5f5',
  activeTextColor = '#18181b',
  size = 'md',
  gap = 8,
  radius = 18,
  swell = 0.2,
  barge = 6,
  shrink = 0.05,
  jelly = 1,
  bounce = 0.25,
  stagger = 22,
  stiffness = 580,
  disabled = false,
  className = '',
}: JellyRadioProps) {
  const normalizedItems = useMemo<JellyRadioItem[]>(() => {
    if (Array.isArray(items)) return items;
    if (items === 'levels') {
      return [
        { value: 'Low', label: 'Low' },
        { value: 'Medium', label: 'Medium' },
        { value: 'High', label: 'High' },
      ];
    }
    return [{ value: items, label: items }];
  }, [items]);

  const [internalValue, setInternalValue] = useState<string>(
    defaultValue ?? normalizedItems[0]?.value ?? ''
  );
  const currentValue = value !== undefined ? value : internalValue;
  const activeIndex = Math.max(
    0,
    normalizedItems.findIndex((i) => i.value === currentValue)
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });
  const [jigglingIndex, setJigglingIndex] = useState<number | null>(null);
  const [pressedIndex, setPressedIndex] = useState<number | null>(null);

  // Measure active chip to position the gliding jelly pill
  useEffect(() => {
    const updatePill = () => {
      const btn = itemRefs.current[activeIndex];
      if (!btn) return;
      setPillStyle({
        left: btn.offsetLeft,
        width: btn.offsetWidth,
      });
    };
    updatePill();
    const ro = new ResizeObserver(updatePill);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [activeIndex, normalizedItems]);

  const durationMs = Math.max(220, Math.round(420 * (580 / Math.max(200, stiffness))));
  const cubicBezier = `cubic-bezier(0.34, ${1 + bounce * 2.2}, 0.64, 1)`;

  function handleSelect(item: JellyRadioItem, idx: number) {
    if (disabled || item.disabled) return;
    if (value === undefined) {
      setInternalValue(item.value);
    }
    setJigglingIndex(idx);
    window.setTimeout(() => setJigglingIndex(null), durationMs + 60);
    onChange?.(item.value, idx);
  }

  return (
    <div
      ref={containerRef}
      role="radiogroup"
      className={`relative inline-flex items-center select-none ${className}`}
      style={{ gap: `${gap}px` }}
    >
      {/* Gliding Active Jelly Pill */}
      {pillStyle.width > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 pointer-events-none"
          style={{
            left: `${pillStyle.left}px`,
            width: `${pillStyle.width}px`,
            backgroundColor: activeColor,
            borderRadius: `${radius}px`,
            transform:
              jigglingIndex !== null
                ? `scaleX(${1 + 0.08 * jelly}) scaleY(${1 - 0.06 * jelly})`
                : 'scaleX(1) scaleY(1)',
            transition: `left ${durationMs}ms ${cubicBezier}, width ${durationMs}ms ${cubicBezier}, transform ${Math.round(
              durationMs * 0.7
            )}ms ${cubicBezier}`,
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.14)',
          }}
        />
      )}

      {normalizedItems.map((item, idx) => {
        const isActive = idx === activeIndex;
        const isDisabled = disabled || Boolean(item.disabled);
        const dist = idx - activeIndex;
        const isPressed = pressedIndex === idx;

        // Jelly physics: active swells, adjacent chips barge outward, inactive shrink slightly
        let tx = 0;
        if (jigglingIndex !== null && idx !== activeIndex) {
          tx = dist < 0 ? -barge : barge;
        }
        const scale = isPressed
          ? 1 - shrink * 1.4
          : isActive && jigglingIndex === idx
          ? 1 + swell * 0.25
          : isActive
          ? 1 + swell * 0.08
          : jigglingIndex !== null
          ? 1 - shrink
          : 1;

        return (
          <button
            key={item.value}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={isDisabled}
            onPointerDown={() => !isDisabled && setPressedIndex(idx)}
            onPointerUp={() => setPressedIndex(null)}
            onPointerLeave={() => setPressedIndex(null)}
            onClick={() => handleSelect(item, idx)}
            className={`relative z-10 inline-flex items-center justify-center font-semibold whitespace-nowrap ${
              SIZE_CLASSES[size]
            } ${isDisabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'}`}
            style={{
              backgroundColor: isActive ? 'transparent' : chipColor,
              color: isActive ? activeTextColor : textColor,
              borderRadius: `${radius}px`,
              transform: `translateX(${tx}px) scale(${scale})`,
              transition: `transform ${durationMs}ms ${cubicBezier} ${
                Math.abs(dist) * stagger
              }ms, color 180ms ease, background-color 180ms ease`,
            }}
          >
            {item.icon && <span className="inline-flex shrink-0">{item.icon}</span>}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
