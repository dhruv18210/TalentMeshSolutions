'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
    motion,
    AnimatePresence,
    useMotionValue,
    useSpring,
    useTransform,
    useVelocity,
    useReducedMotion,
} from 'framer-motion';
import {
    Monitor,
    Heart,
    Landmark,
    Factory,
    ShoppingBag,
    Truck,
    GraduationCap,
    Megaphone,
    Users,
    Headphones,
} from 'lucide-react';
import { INDUSTRY_ROWS } from '@/content/home';
import styles from './home.module.css';

const ICONS = {
    monitor: Monitor,
    heart: Heart,
    landmark: Landmark,
    factory: Factory,
    shoppingBag: ShoppingBag,
    truck: Truck,
    graduationCap: GraduationCap,
    megaphone: Megaphone,
    users: Users,
    headphones: Headphones,
};

const FLAT_INDUSTRIES = INDUSTRY_ROWS.flat();

export default function IndustriesGrid() {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
    const [supportsHover, setSupportsHover] = useState(false);
    const [isTouchMode, setIsTouchMode] = useState(false);
    const [cardSize, setCardSize] = useState({ width: 320, height: 200 });
    const containerRef = useRef<HTMLDivElement>(null);
    const isTouchRef = useRef(false);
    const reduceMotion = useReducedMotion();

    // Detect hover capability and responsive card dimensions.
    useEffect(() => {
        const mq = window.matchMedia('(hover: hover)');
        const updateHover = () => {
            setSupportsHover(mq.matches);
            if (!mq.matches) {
                isTouchRef.current = true;
                setIsTouchMode(true);
            }
        };
        const updateSize = () => {
            const w = Math.min(320, Math.max(220, window.innerWidth - 32));
            setCardSize({ width: w, height: Math.round(w * (200 / 320)) });
        };
        updateHover();
        updateSize();
        mq.addEventListener('change', updateHover);
        window.addEventListener('resize', updateSize);
        return () => {
            mq.removeEventListener('change', updateHover);
            window.removeEventListener('resize', updateSize);
        };
    }, []);

    // Dismiss touch preview when tapping outside.
    useEffect(() => {
        if (hoveredIndex === null || !isTouchMode) return;
        const onPointerDown = (e: PointerEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setHoveredIndex(null);
            }
        };
        document.addEventListener('pointerdown', onPointerDown);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
        };
    }, [hoveredIndex, isTouchMode]);

    // Coordinates for the follower card, softened by a spring for lag/inertia.
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const springConfig = { damping: 25, stiffness: 220, mass: 0.6 };
    const x = useSpring(mouseX, springConfig);
    const y = useSpring(mouseY, springConfig);

    // Tilt the card in the direction the cursor is travelling.
    const xVelocity = useVelocity(mouseX);
    const rotateRaw = useTransform(xVelocity, [-2000, 2000], [-10, 10]);
    const rotate = useSpring(rotateRaw, { damping: 20, stiffness: 200 });

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isTouchRef.current) return;
        mouseX.set(e.clientX - 160);
        mouseY.set(e.clientY - 210);
    };

    const handleTagClick = (flatIndex: number) => {
        if (!isTouchRef.current && supportsHover) return;
        setHoveredIndex((prev) => (prev === flatIndex ? null : flatIndex));
    };

    const showFollower = !reduceMotion;

    return (
        <section className="relative" id="industries" onMouseMove={handleMouseMove}>
            <div className={styles.section}>
                {/* Same label-and-statement layout as WhyUs. */}
                <div className={`${styles.inner} ${styles.whyIntroGrid}`}>
                    <p className={styles.whyLabel}>Industries We Serve</p>
                    <div>
                        <h2 className={`${styles.whyStatement} ${styles.industriesTitle}`}>
                            Recruitment Solutions Across Multiple Industries
                        </h2>
                        <p className={styles.industriesLede}>
                            We recruit skilled professionals across a wide range of industries.
                        </p>

                        <AnimatePresence mode="wait">
                            {showFollower && isTouchMode && hoveredIndex !== null && (
                                <motion.div
                                    key={FLAT_INDUSTRIES[hoveredIndex].name}
                                    initial={{ opacity: 0, scale: 0.92 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.92 }}
                                    transition={{ type: 'spring', damping: 25, stiffness: 260 }}
                                    className={styles.industryTouchPreview}
                                    style={{
                                        width: cardSize.width,
                                        height: cardSize.height,
                                    }}
                                >
                                    <motion.img
                                        src={FLAT_INDUSTRIES[hoveredIndex].image}
                                        alt={FLAT_INDUSTRIES[hoveredIndex].name}
                                        initial={{ scale: 1.12 }}
                                        animate={{ scale: 1 }}
                                        exit={{ scale: 1.12 }}
                                        transition={{ duration: 0.35, ease: 'easeOut' }}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div ref={containerRef} className={styles.industriesContainer}>
                            {INDUSTRY_ROWS.map((row, rowIndex) => (
                                <div key={rowIndex} className={styles.industryRow}>
                                    {row.map((ind) => {
                                        const Icon = ICONS[ind.icon as keyof typeof ICONS] || Monitor;
                                        const flatIndex = FLAT_INDUSTRIES.indexOf(ind);
                                        const isActive = hoveredIndex === flatIndex;
                                        return (
                                            <div
                                                key={ind.name}
                                                className={styles.industryTag}
                                                data-active={isActive ? 'true' : undefined}
                                                style={{ '--hover-color': ind.color } as React.CSSProperties}
                                                onPointerDown={(e) => {
                                                    const touch = e.pointerType !== 'mouse';
                                                    isTouchRef.current = touch;
                                                    setIsTouchMode(touch);
                                                }}
                                                onMouseEnter={(e) => {
                                                    if (!isTouchRef.current && supportsHover) {
                                                        if (hoveredIndex === null) {
                                                            mouseX.jump(e.clientX - 160);
                                                            mouseY.jump(e.clientY - 210);
                                                        }
                                                        setHoveredIndex(flatIndex);
                                                    }
                                                }}
                                                onMouseLeave={() => {
                                                    if (!isTouchRef.current && supportsHover) setHoveredIndex(null);
                                                }}
                                                onClick={() => handleTagClick(flatIndex)}
                                            >
                                                <span className={styles.tagIcon}>
                                                    <Icon size={22} />
                                                </span>
                                                <span className={styles.tagName}>{ind.name}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Warm the browser cache so the follower card paints without a gap. */}
            {showFollower && (
                <div style={{ display: 'none' }} aria-hidden="true">
                    {FLAT_INDUSTRIES.map((ind) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={ind.name} src={ind.image} alt="" />
                    ))}
                </div>
            )}

            {/* Cursor-following preview card (desktop pointer only) */}
            <AnimatePresence>
                {showFollower && !isTouchMode && hoveredIndex !== null && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 250 }}
                        style={{
                            position: 'fixed',
                            left: 0,
                            top: 0,
                            x,
                            y,
                            rotate,
                            width: cardSize.width,
                            height: cardSize.height,
                            pointerEvents: 'none',
                            zIndex: 9999,
                            overflow: 'hidden',
                            borderRadius: '16px',
                            boxShadow:
                                '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 8px 16px -8px rgba(0, 0, 0, 0.15)',
                            border: '1px solid rgba(255, 255, 255, 0.3)',
                            backgroundColor: 'rgba(255, 255, 255, 0.8)',
                            backdropFilter: 'blur(8px)',
                        }}
                    >
                        <motion.img
                            src={FLAT_INDUSTRIES[hoveredIndex].image}
                            alt={FLAT_INDUSTRIES[hoveredIndex].name}
                            initial={{ scale: 1.15 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 1.15 }}
                            transition={{ duration: 0.35, ease: 'easeOut' }}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}
