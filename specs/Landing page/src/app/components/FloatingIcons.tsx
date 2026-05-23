import { motion } from 'motion/react';
import {
  Brain,
  CheckCircle,
  Users,
  Lightning,
  GitBranch,
  TrendUp,
  Cpu,
} from 'phosphor-react';
import type { Icon as PhosphorIcon } from 'phosphor-react';

interface FloatingIconProps {
  Icon: PhosphorIcon;
  size: number;
  opacity: number;
  left?: string;
  right?: string;
  top: string;
  rotation: number;
  duration: number;
  delay: number;
  label?: string;
}

function FloatingIcon({
  Icon,
  size,
  opacity,
  left,
  right,
  top,
  rotation,
  duration,
  delay,
  label,
}: FloatingIconProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity, scale: 1 }}
      transition={{
        opacity: { duration: 0.6, delay: 0.8 + delay, ease: 'easeOut' },
        scale: { duration: 0.6, delay: 0.8 + delay, ease: 'easeOut' },
      }}
      style={{
        position: 'absolute',
        left,
        right,
        top,
      }}
      className="pointer-events-none"
    >
      <motion.div
        animate={{
          y: [-8, 8],
          rotate: [rotation - 3, rotation + 3],
        }}
        transition={{
          y: { duration, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse' },
          rotate: {
            duration: duration * 0.8,
            ease: 'easeInOut',
            repeat: Infinity,
            repeatType: 'reverse',
          },
        }}
        className="relative"
      >
        <Icon size={size} weight="bold" className="text-white" />
        {label && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ delay: 1.2 + delay, duration: 0.4 }}
            className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs text-white/40 font-light"
          >
            {label}
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}

export function FloatingIcons() {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Left side cluster */}
      <FloatingIcon
        Icon={Brain}
        size={51}
        opacity={1}
        left="6%"
        top="28%"
        rotation={-8}
        duration={7}
        delay={0}
      />

      <FloatingIcon
        Icon={CheckCircle}
        size={44}
        opacity={1}
        left="9%"
        top="52%"
        rotation={6}
        duration={9}
        delay={0.08}
        label="AI Verification"
      />

      <FloatingIcon
        Icon={Users}
        size={48}
        opacity={1}
        left="4%"
        top="72%"
        rotation={-4}
        duration={6}
        delay={0.16}
      />

      {/* Right side cluster */}
      <FloatingIcon
        Icon={Lightning}
        size={41}
        opacity={1}
        right="12%"
        top="22%"
        rotation={10}
        duration={8}
        delay={0.24}
      />

      <FloatingIcon
        Icon={GitBranch}
        size={46}
        opacity={1}
        right="8%"
        top="45%"
        rotation={-6}
        duration={11}
        delay={0.32}
      />

      <FloatingIcon
        Icon={TrendUp}
        size={51}
        opacity={1}
        right="14%"
        top="65%"
        rotation={5}
        duration={7.5}
        delay={0.4}
      />

      <FloatingIcon
        Icon={Cpu}
        size={44}
        opacity={1}
        right="9%"
        top="80%"
        rotation={-10}
        duration={9.5}
        delay={0.48}
      />
    </div>
  );
}
