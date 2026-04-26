'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

const CONSTANTS = {
    containerSizeClass: 'h-[min(24rem,88vw)] w-[min(24rem,88vw)]',
    triggerHeight: 56,
    triggerWidth: 214,
    triggerOpenSize: 104,
    innerRadiusPct: 27,
    outerRadiusPct: 49,
    iconRadiusPct: 38,
    segmentGapAngle: 2.2
};

const polarToPercent = (angleDeg: number, radiusPct: number) => {
    const theta = (angleDeg * Math.PI) / 180 - Math.PI / 2;

    return {
        x: 50 + radiusPct * Math.cos(theta),
        y: 50 + radiusPct * Math.sin(theta)
    };
};

const buildArcPoints = (startDeg: number, endDeg: number, radiusPct: number, steps: number) =>
    Array.from({ length: steps + 1 }, (_, index) => {
        const progress = index / steps;
        const angle = startDeg + (endDeg - startDeg) * progress;
        return polarToPercent(angle, radiusPct);
    });

const getSegmentRange = (index: number, totalItems: number) => {
    const sliceAngle = 360 / Math.max(totalItems, 1);
    const start = index * sliceAngle + CONSTANTS.segmentGapAngle / 2;
    const end = (index + 1) * sliceAngle - CONSTANTS.segmentGapAngle / 2;

    return { end, start };
};

const getSegmentMidAngle = (index: number, totalItems: number) => {
    const { end, start } = getSegmentRange(index, totalItems);

    return (start + end) / 2;
};

const buildSegmentClipPath = (index: number, totalItems: number) => {
    const { end, start } = getSegmentRange(index, totalItems);
    const steps = Math.max(8, Math.ceil((end - start) / 10));
    const outerArc = buildArcPoints(start, end, CONSTANTS.outerRadiusPct, steps);
    const innerArc = buildArcPoints(end, start, CONSTANTS.innerRadiusPct, steps);

    return `polygon(${[...outerArc, ...innerArc].map((point) => `${point.x}% ${point.y}%`).join(', ')})`;
};

const getSegmentAnchor = (index: number, totalItems: number) => {
    const midAngle = getSegmentMidAngle(index, totalItems);

    return polarToPercent(midAngle, CONSTANTS.iconRadiusPct);
};

const getSegmentHoverOffset = (index: number, totalItems: number, distance: number) => {
    const theta = (getSegmentMidAngle(index, totalItems) * Math.PI) / 180 - Math.PI / 2;

    return {
        x: Math.cos(theta) * distance,
        y: Math.sin(theta) * distance
    };
};

interface MenuItemProps {
    item: CircleMenuItem;
    index: number;
    totalItems: number;
    onSelect: () => void;
    isSelected?: boolean;
    isTouchDevice?: boolean;
    onHoverChange?: (item: CircleMenuItem | null) => void;
}

const MenuItem = ({ item, index, totalItems, onSelect, isSelected = false, isTouchDevice = false, onHoverChange }: MenuItemProps) => {
    const clipPath = buildSegmentClipPath(index, totalItems);
    const anchor = getSegmentAnchor(index, totalItems);
    const hoverOffset = getSegmentHoverOffset(index, totalItems, 18);
    const { disabled = false, icon, label, onClick } = item;

    return (
        <motion.button
            type="button"
            aria-label={label}
            aria-disabled={disabled}
            aria-pressed={isSelected}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{
                opacity: 1,
                scale: isSelected ? 1.06 : 1,
                x: isSelected ? hoverOffset.x : 0,
                y: isSelected ? hoverOffset.y : 0
            }}
            exit={{ opacity: 0, scale: 0.92 }}
            whileHover={
                isTouchDevice
                    ? undefined
                    : {
                          scale: 1.06,
                          x: hoverOffset.x,
                          y: hoverOffset.y,
                          transition: {
                              duration: 0.16,
                              ease: 'easeOut'
                          }
                      }
            }
            whileTap={
                disabled
                    ? undefined
                    : {
                          scale: 1.06,
                          x: hoverOffset.x,
                          y: hoverOffset.y,
                          transition: {
                              duration: 0.14,
                              ease: 'easeOut'
                          }
                      }
            }
            transition={{ delay: index * 0.03, duration: 0.18, ease: 'easeOut' }}
            onClick={() => {
                if (disabled) {
                    return;
                }

                onSelect();

                if (!isTouchDevice) {
                    onClick?.();
                }
            }}
            onHoverStart={() => {
                if (!isTouchDevice) {
                    onHoverChange?.(item);
                }
            }}
            onHoverEnd={() => {
                if (!isTouchDevice) {
                    onHoverChange?.(null);
                }
            }}
            className={cn(
                'group/menu-item absolute inset-0 z-0 backdrop-blur-md transition-colors duration-150 hover:z-30',
                disabled
                    ? 'cursor-default bg-[#1b1434]/45 text-white/35 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03)]'
                    : isSelected
                      ? 'z-30 cursor-pointer bg-[#5b43bd]/62 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_18px_40px_rgba(125,92,255,0.22)]'
                    : 'cursor-pointer bg-[#281e4c]/68 text-white/90 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)] hover:bg-[#5b43bd]/62'
            )}
            style={{
                WebkitClipPath: clipPath,
                clipPath,
                transformOrigin: '50% 50%'
            }}
        >
            <span
                className={cn(
                    'absolute flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-sm transition-colors duration-150',
                    disabled
                        ? 'border-white/6 bg-[#221943]/45 text-white/30'
                        : isSelected
                          ? 'border-white/18 bg-[#7d5cff]/78 text-white'
                        : 'border-white/12 bg-[#3b2d7a]/55 text-white/90 group-hover/menu-item:border-white/18 group-hover/menu-item:bg-[#7d5cff]/78'
                )}
                style={{
                    left: `${anchor.x}%`,
                    top: `${anchor.y}%`
                }}
            >
                {icon}
            </span>
        </motion.button>
    );
};

export interface CircleMenuItem {
    label: string;
    description?: string;
    icon: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
}

export interface CircleMenuProps {
    items: CircleMenuItem[];
    openIcon?: React.ReactNode;
    closeIcon?: React.ReactNode;
    onItemHoverChange?: (item: CircleMenuItem | null) => void;
}

export function CircleMenu({
    items,
    openIcon = <span className="text-base font-semibold text-white">Game Mode</span>,
    closeIcon = <X size={18} className="text-white" />,
    onItemHoverChange
}: CircleMenuProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isTouchDevice, setIsTouchDevice] = useState(false);
    const [selectedItemLabel, setSelectedItemLabel] = useState<string | null>(null);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(hover: none), (pointer: coarse)');
        const updateInteractionMode = () => setIsTouchDevice(mediaQuery.matches);

        updateInteractionMode();
        mediaQuery.addEventListener('change', updateInteractionMode);

        return () => mediaQuery.removeEventListener('change', updateInteractionMode);
    }, []);

    useEffect(() => {
        if (!isOpen) {
            setSelectedItemLabel(null);
            onItemHoverChange?.(null);
        }
    }, [isOpen, onItemHoverChange]);

    useEffect(() => {
        if (!isTouchDevice) {
            setSelectedItemLabel(null);
        }
    }, [isTouchDevice]);

    const selectedItem = items.find((item) => item.label === selectedItemLabel) ?? null;
    const isTouchSelectionActive = isTouchDevice && isOpen && Boolean(selectedItem);
    const centerLabel = isTouchSelectionActive ? <span className="text-base font-semibold text-white">Play</span> : openIcon;

    return (
        <div className="relative place-self-center">
            <div className={cn('relative flex items-center justify-center', CONSTANTS.containerSizeClass)}>
                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.88, rotate: -8, filter: 'blur(8px)' }}
                            animate={{ opacity: 1, scale: 1, rotate: 0, filter: 'blur(0px)' }}
                            exit={{ opacity: 0, scale: 0.9, rotate: 6, filter: 'blur(6px)' }}
                            transition={{ duration: 0.22, ease: 'easeOut' }}
                            className="absolute inset-0"
                        >
                            {items.map((item, index) => (
                                <MenuItem
                                    key={`menu-item-${item.label}-${index}`}
                                    item={item}
                                    index={index}
                                    totalItems={items.length}
                                    isSelected={selectedItemLabel === item.label}
                                    isTouchDevice={isTouchDevice}
                                    onSelect={() => {
                                        if (isTouchDevice) {
                                            if (selectedItemLabel === item.label) {
                                                setSelectedItemLabel(null);
                                                onItemHoverChange?.(null);
                                                return;
                                            }

                                            setSelectedItemLabel(item.label);
                                            onItemHoverChange?.(item);
                                            return;
                                        }

                                        setIsOpen(false);
                                    }}
                                    onHoverChange={onItemHoverChange}
                                />
                            ))}

                        </motion.div>
                    )}
                </AnimatePresence>

                <motion.button
                    type="button"
                    onClick={() => {
                        if (isTouchSelectionActive) {
                            selectedItem?.onClick?.();
                            return;
                        }

                        setIsOpen((open) => !open);
                    }}
                    animate={{
                        height: isTouchSelectionActive ? CONSTANTS.triggerHeight : isOpen ? 72 : CONSTANTS.triggerHeight,
                        width: isTouchSelectionActive ? 140 : isOpen ? 72 : CONSTANTS.triggerWidth,
                        y: isOpen ? 0 : -28,
                        borderRadius: isTouchSelectionActive ? 16 : isOpen ? 999 : 16,
                        backgroundColor: isTouchSelectionActive ? '#7d5cff' : isOpen ? 'rgba(64,47,134,0.74)' : '#7d5cff',
                        boxShadow: isTouchSelectionActive
                            ? '0 18px 42px rgba(125,92,255,0.35)'
                            : isOpen
                            ? 'inset 0 0 0 1px rgba(255,255,255,0.14), 0 12px 32px rgba(30,18,72,0.3)'
                            : '0 18px 42px rgba(125,92,255,0.35)'
                    }}
                    whileHover={
                        isTouchDevice
                            ? undefined
                            : {
                                  backgroundColor: isOpen ? 'rgba(91,67,189,0.86)' : '#8b6bff',
                                  boxShadow: isOpen
                                      ? 'inset 0 0 0 1px rgba(255,255,255,0.18), 0 16px 40px rgba(125,92,255,0.32)'
                                      : '0 22px 58px rgba(125,92,255,0.52)',
                                  y: isOpen ? 0 : -30
                              }
                    }
                    whileTap={{
                        scale: 0.97,
                        y: isOpen ? 0 : -26,
                        transition: {
                            duration: 0.12,
                            ease: 'easeOut'
                        }
                    }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className={cn(
                        'relative z-20 flex items-center justify-center border text-white outline-none backdrop-blur-sm',
                        isTouchSelectionActive || !isOpen
                            ? 'border-transparent px-7 py-3.5 text-base font-semibold hover:-translate-y-0.5 hover:bg-[#8b6bff]'
                            : isOpen
                            ? 'border-white/10'
                            : 'border-transparent px-7 py-3.5 text-base font-semibold hover:-translate-y-0.5 hover:bg-[#8b6bff]'
                    )}
                >
                    <AnimatePresence mode="wait">
                        {isTouchSelectionActive ? (
                            <motion.span
                                key="menu-play"
                                initial={{ opacity: 0, scale: 0.75, filter: 'blur(8px)' }}
                                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                                exit={{ opacity: 0, scale: 0.75, filter: 'blur(8px)' }}
                                transition={{ duration: 0.16 }}
                            >
                                {centerLabel}
                            </motion.span>
                        ) : isOpen ? (
                            <motion.span
                                key="menu-close"
                                initial={{ opacity: 0, scale: 0.75, filter: 'blur(8px)' }}
                                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                                exit={{ opacity: 0, scale: 0.75, filter: 'blur(8px)' }}
                                transition={{ duration: 0.16 }}
                            >
                                {closeIcon}
                            </motion.span>
                        ) : (
                            <motion.span
                                key="menu-open"
                                initial={{ opacity: 0, scale: 0.75, filter: 'blur(8px)' }}
                                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                                exit={{ opacity: 0, scale: 0.75, filter: 'blur(8px)' }}
                                transition={{ duration: 0.16 }}
                            >
                                {openIcon}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </motion.button>
            </div>
        </div>
    );
}

export default CircleMenu;
