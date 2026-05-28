'use client';

import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ButtonHTMLAttributes, ReactNode, useRef } from 'react';
import { LoaderCircle } from 'lucide-react';

interface GlowButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
}

export default function GlowButton(props: GlowButtonProps) {
  const {
    children,
    variant = 'primary',
    size = 'md',
    loading = false,
    icon,
    iconRight,
    disabled,
    onClick,
    type = 'button',
    style,
    onDrag,
    onDragStart,
    onDragEnd,
    onAnimationStart,
    onAnimationEnd,
    onAnimationIteration,
    onTransitionEnd,
    ...rest
  } = props;
  const ref = useRef<HTMLButtonElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 350, damping: 26 });
  const sy = useSpring(my, { stiffness: 350, damping: 26 });

  const onMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!ref.current || disabled || loading) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - (r.left + r.width / 2)) * 0.15);
    my.set((e.clientY - (r.top + r.height / 2)) * 0.15);
  };
  const onMouseLeave = () => { mx.set(0); my.set(0); };

  /* ── Sizes ── */
  const sizes = {
    xs: { padding: '4px 10px',  fontSize: 11, height: 26, radius: 5,  gap: 4,  iconSize: 11 },
    sm: { padding: '6px 12px',  fontSize: 12, height: 30, radius: 6,  gap: 5,  iconSize: 12 },
    md: { padding: '8px 16px',  fontSize: 13, height: 36, radius: 8,  gap: 6,  iconSize: 14 },
    lg: { padding: '11px 24px', fontSize: 14, height: 44, radius: 10, gap: 7,  iconSize: 15 },
  }[size];

  /* ── Variant styles ── */
  const variants: Record<string, React.CSSProperties> = {
    primary: {
      background: 'linear-gradient(180deg, #27c564 0%, #16a34a 100%)',
      color: '#fff',
      border: '1px solid rgba(255,255,255,0.12)',
      boxShadow: '0 1px 0 rgba(255,255,255,0.14) inset, 0 4px 14px rgba(34,197,94,0.18), 0 1px 3px rgba(0,0,0,0.5)',
    },
    secondary: {
      background: 'rgba(255,255,255,0.05)',
      color: 'var(--text-secondary)',
      border: '1px solid var(--border)',
      boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
    },
    ghost: {
      background: 'transparent',
      color: 'var(--text-secondary)',
      border: '1px solid transparent',
      boxShadow: 'none',
    },
    danger: {
      background: 'rgba(248,113,113,0.1)',
      color: '#f87171',
      border: '1px solid rgba(248,113,113,0.2)',
      boxShadow: 'none',
    },
  };

  const isDisabled = disabled || loading;

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={isDisabled}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: sizes.gap,
        padding: sizes.padding,
        fontSize: sizes.fontSize,
        height: sizes.height,
        borderRadius: sizes.radius,
        fontFamily: 'var(--font-display)',
        fontWeight: 600,
        letterSpacing: '-0.01em',
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        opacity: isDisabled && !loading ? 0.38 : 1,
        position: 'relative',
        overflow: 'hidden',
        userSelect: 'none',
        whiteSpace: 'nowrap',
        transition: 'opacity 0.2s',
        x: sx,
        y: sy,
        ...variants[variant],
        ...style,
      } as any}
      whileHover={!isDisabled ? {
        scale: 1.015,
        ...(variant === 'primary' ? {
          boxShadow: '0 1px 0 rgba(255,255,255,0.18) inset, 0 6px 22px rgba(34,197,94,0.26), 0 2px 6px rgba(0,0,0,0.5)',
        } : {}),
        ...(variant === 'secondary' ? {
          background: 'rgba(255,255,255,0.08)',
          borderColor: 'rgba(255,255,255,0.1)',
          color: 'var(--text-primary)',
        } : {}),
        ...(variant === 'ghost' ? {
          background: 'rgba(255,255,255,0.04)',
          color: 'var(--text-primary)',
        } : {}),
      } : {}}
      whileTap={!isDisabled ? { scale: 0.97, y: 1 } : {}}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      transition={{ type: 'spring', stiffness: 480, damping: 28 }}
      {...rest}
    >
      {/* Shimmer sweep */}
      {variant === 'primary' && !isDisabled && (
        <motion.span
          initial={{ x: '-100%' }}
          whileHover={{ x: '210%' }}
          transition={{ duration: 0.55, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Icon / Loader */}
      {loading ? (
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
          style={{ display: 'flex', alignItems: 'center', color: 'currentColor' }}
        >
          <LoaderCircle size={sizes.iconSize} strokeWidth={2} />
        </motion.span>
      ) : icon ? (
        <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>{icon}</span>
      ) : null}

      <span>{children}</span>

      {iconRight && !loading && (
        <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>{iconRight}</span>
      )}
    </motion.button>
  );
}
