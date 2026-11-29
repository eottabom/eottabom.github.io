import { useCallback, useEffect, useRef, useState, type JSX } from 'react';
import Link from 'next/link';
import { Ban, Clock3, Database, FileCode2, Gauge, Globe2, Layers, ListTodo, Lock, ShieldCheck, type LucideIcon } from 'lucide-react';
import type { VisualNote, VisualNoteItem } from '../../lib/visual-notes';
import VisualNoteScene from './VisualNoteScene';
import styles from './VisualNotePlayer.module.css';

interface Props {
    note: VisualNote;
}

const REVEAL_START = 300;
const REVEAL_STEP = 500;
const SWIPE_THRESHOLD = 50;
const ITEM_ICONS: Record<NonNullable<VisualNoteItem['icon']>, LucideIcon> = {
    database: Database,
    redis: Layers,
    code: FileCode2,
    external: Globe2,
    shield: ShieldCheck,
    lock: Lock,
    load: Gauge,
    timeout: Clock3,
    stop: Ban,
    continue: ListTodo,
};

const ItemIcon = ({ name }: { name: NonNullable<VisualNoteItem['icon']> }): JSX.Element => {
    const Icon = ITEM_ICONS[name];
    return <Icon aria-hidden="true" size={22} strokeWidth={2} />;
};

export default function VisualNotePlayer({ note }: Props) {
    const [current, setCurrent] = useState(0);
    const [elapsed, setElapsed] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [hasMotion, setHasMotion] = useState(false);
    const touchStartX = useRef(0);
    const frame = note.frames[current];
    const frameCount = note.frames.length;

    useEffect(() => {
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        setHasMotion(!motion.matches);
        setIsPlaying(!motion.matches);
        const onChange = (event: MediaQueryListEvent): void => {
            setHasMotion(!event.matches);
            setIsPlaying(!event.matches);
        };
        motion.addEventListener('change', onChange);
        return () => motion.removeEventListener('change', onChange);
    }, []);

    const goTo = useCallback((index: number): void => {
        setCurrent(Math.max(0, Math.min(frameCount - 1, index)));
        setElapsed(0);
    }, [frameCount]);

    useEffect(() => {
        if (!isPlaying) {
            return;
        }
        let previous = performance.now();
        const tick = (): void => {
            const now = performance.now();
            if (!document.hidden) {
                setElapsed((value) => Math.min(frame.duration, value + Math.max(0, now - previous)));
            }
            previous = now;
        };
        const timer = window.setInterval(tick, 100);
        return () => window.clearInterval(timer);
    }, [frame.duration, isPlaying]);

    useEffect(() => {
        if (!isPlaying || elapsed < frame.duration) {
            return;
        }
        if (current === frameCount - 1) {
            setIsPlaying(false);
            return;
        }
        goTo(current + 1);
    }, [current, elapsed, frame.duration, frameCount, goTo, isPlaying]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent): void => {
            if (event.key === 'ArrowRight') {
                goTo(current + 1);
            } else if (event.key === 'ArrowLeft') {
                goTo(current - 1);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [current, goTo]);

    const visible = (index: number): boolean => !hasMotion || !isPlaying || elapsed >= REVEAL_START + index * REVEAL_STEP;
    const togglePlayback = (): void => {
        if (!isPlaying && current === frameCount - 1 && elapsed >= frame.duration) {
            goTo(0);
        }
        setIsPlaying((value) => !value);
    };
    const pageLabel = `${String(current + 1).padStart(2, '0')} / ${String(frameCount).padStart(2, '0')}`;

    return (
        <section className={styles.player} aria-label={`${note.title} Visual Note`}>
            <div
                className={`${styles.card} ${styles[frame.tone]}`}
                onTouchStart={(event) => { touchStartX.current = event.changedTouches[0].screenX; }}
                onTouchEnd={(event) => {
                    const distance = event.changedTouches[0].screenX - touchStartX.current;
                    if (Math.abs(distance) > SWIPE_THRESHOLD) {
                        goTo(current + (distance < 0 ? 1 : -1));
                    }
                }}
            >
                <article key={current} className={styles.slide} aria-label={frame.label}>
                    <div className={styles.topline}><span>{frame.label}</span><span>{pageLabel}</span></div>
                    <h2 className={styles.heading}>
                        {frame.heading && <>{frame.heading}<br /></>}
                        <strong>{frame.emphasis}</strong>
                        {frame.ending && <><br />{frame.ending}</>}
                    </h2>
                    {frame.lead && <p className={`${styles.lead} ${visible(0) ? styles.visible : styles.hidden}`}>{frame.lead}</p>}
                    {frame.kind === 'cover' && frame.image && (
                        <img className={`${styles.coverCat} ${visible(0) ? styles.visible : styles.hidden}`} src={frame.image} alt="노트북으로 원인을 살펴보는 어떠냥" />
                    )}
                    <VisualNoteScene frame={frame} />
                    {(frame.kind === 'list' || frame.kind === 'flow') && frame.items && (
                        <div className={`${styles.items} ${frame.kind === 'flow' ? styles.flow : ''}`}>
                            {frame.items.map((item, index) => (
                                <div key={item.label} className={`${styles.item} ${visible(index + 1) ? styles.visible : styles.hidden}`}>
                                    <span className={`${styles.itemLabel} ${item.icon === 'redis' ? styles.redisLabel : ''}`}>
                                        {item.icon && <ItemIcon name={item.icon} />}
                                        {item.label}
                                    </span>
                                    <div><b>{item.title}</b>{item.detail && <small>{item.detail}</small>}</div>
                                </div>
                            ))}
                        </div>
                    )}
                    {frame.kind === 'metrics' && frame.items && frame.visual !== 'bars' && (
                        <div className={styles.metrics}>
                            {frame.items.map((item, index) => (
                                <div key={item.label} className={`${styles.metric} ${visible(index + 1) ? styles.visible : styles.hidden}`}>
                                    <small>{item.label}</small><b>{item.title}<em>{item.detail}</em></b>
                                </div>
                            ))}
                        </div>
                    )}
                    {frame.note && <p className={`${styles.note} ${frame.visual === 'bars' ? styles.noteAtBottom : ''} ${visible((frame.items?.length ?? 0) + 1) ? styles.visible : styles.hidden}`}>{frame.note}</p>}
                    {current === frameCount - 1 && (
                        <Link className={styles.sourceLink} href={`/post/${note.sourceSlug}/`}>원문에서 코드와 전체 측정 결과 보기 ↗</Link>
                    )}
                </article>
            </div>
            <div className={styles.playback}>
                <button type="button" onClick={togglePlayback} className={styles.playButton} aria-label={isPlaying ? '일시정지' : '재생'}>{isPlaying ? 'Ⅱ' : '▶'}</button>
                <div className={styles.progress} role="progressbar" aria-label="현재 카드 재생 진행률" aria-valuenow={Math.round(elapsed / frame.duration * 100)} aria-valuemin={0} aria-valuemax={100}>
                    <span style={{ width: `${Math.min(100, elapsed / frame.duration * 100)}%` }} />
                </div>
                <span className={styles.timeLabel}>{pageLabel}</span>
            </div>
            <nav className={styles.controls} aria-label="카드 이동">
                <button type="button" onClick={() => goTo(current - 1)} disabled={current === 0} aria-label="이전 카드">‹</button>
                <div className={styles.dots}>
                    {note.frames.map((item, index) => (
                        <button key={item.label} type="button" onClick={() => goTo(index)} className={index === current ? styles.activeDot : ''} aria-label={`${index + 1}번째 카드: ${item.label}`} aria-current={index === current ? 'step' : undefined} />
                    ))}
                </div>
                <button type="button" onClick={() => goTo(current + 1)} disabled={current === frameCount - 1} aria-label="다음 카드">›</button>
            </nav>
            <p className={styles.hint}>{isPlaying ? '자동 재생 중이에요. 멈추거나 직접 넘길 수 있어요.' : '재생하거나 원하는 장을 직접 고를 수 있어요.'}</p>
        </section>
    );
}
