'use client';

import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
    DragStartEvent,
    DragOverlay,
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    horizontalListSortingStrategy,
    rectSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableTag, Tag } from './SortableTag';
import { useState, useRef, useEffect, type PointerEvent as ReactPointerEvent, type MouseEvent as ReactMouseEvent } from 'react';
import { Icons } from '@/components/ui/Icon';
import { useTraditionalText } from '@/lib/hooks/useTraditionalText';

interface RecommendTagConfig {
    label: string;
    isSelected: boolean;
    onSelect: () => void;
}

interface TagListProps {
    tags: Tag[];
    selectedTag: string;
    showTagManager: boolean;
    justAddedTag: boolean;
    onTagSelect: (tagId: string) => void;
    onTagDelete: (tagId: string) => void;
    onDragEnd: (event: DragEndEvent) => void;
    onJustAddedTagHandled: () => void;
    recommendTag?: RecommendTagConfig;
}

export function TagList({
    tags,
    selectedTag,
    showTagManager,
    justAddedTag,
    onTagSelect,
    onTagDelete,
    onDragEnd,
    onJustAddedTagHandled,
    recommendTag,
}: TagListProps) {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const dragScrollRef = useRef<{ startX: number; startScrollLeft: number; moved: boolean } | null>(null);
    const suppressClickRef = useRef(false);
    const [isDragScrolling, setIsDragScrolling] = useState(false);
    const [activeId, setActiveId] = useState<string | null>(null);
    const recommendationLabel = useTraditionalText(recommendTag?.label ?? '');
    const activeTagLabel = useTraditionalText(tags.find((tag) => tag.id === activeId)?.label ?? '');

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    // Auto-scroll to end when new tag is added
    useEffect(() => {
        if (justAddedTag && scrollContainerRef.current) {
            scrollContainerRef.current.scrollTo({
                left: scrollContainerRef.current.scrollWidth,
                behavior: 'smooth',
            });
            onJustAddedTagHandled();
        }
    }, [justAddedTag, onJustAddedTagHandled]);

    // Handle horizontal scroll with mouse wheel
    useEffect(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const handleWheel = (e: WheelEvent) => {
            // Check if it's a vertical scroll (mostly deltaY) and negligible horizontal scroll
            if (e.deltaY !== 0 && Math.abs(e.deltaX) < Math.abs(e.deltaY)) {
                e.preventDefault();
                container.scrollLeft += e.deltaY;
            }
        };

        // Add passive: false to allow preventDefault
        container.addEventListener('wheel', handleWheel, { passive: false });

        return () => {
            container.removeEventListener('wheel', handleWheel);
        };
    }, []);

    // Drag-to-scroll with the mouse (outside tag-manager mode, where dragging sorts instead).
    // Touch keeps native overflow scrolling; the container's touch-action allows pan-x.
    const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (showTagManager || e.pointerType === 'touch' || e.button !== 0) return;
        const container = scrollContainerRef.current;
        if (!container || container.scrollWidth <= container.clientWidth) return;

        dragScrollRef.current = {
            startX: e.clientX,
            startScrollLeft: container.scrollLeft,
            moved: false,
        };

        const handleMove = (ev: PointerEvent) => {
            const drag = dragScrollRef.current;
            if (!drag) return;
            const dx = ev.clientX - drag.startX;
            if (!drag.moved && Math.abs(dx) <= 4) return;
            drag.moved = true;
            setIsDragScrolling(true);
            container.scrollLeft = drag.startScrollLeft - dx;
        };

        const handleUp = () => {
            window.removeEventListener('pointermove', handleMove);
            window.removeEventListener('pointerup', handleUp);
            window.removeEventListener('pointercancel', handleUp);
            // Releasing a drag must not select the tag under the pointer.
            if (dragScrollRef.current?.moved) suppressClickRef.current = true;
            dragScrollRef.current = null;
            setIsDragScrolling(false);
        };

        window.addEventListener('pointermove', handleMove);
        window.addEventListener('pointerup', handleUp);
        window.addEventListener('pointercancel', handleUp);
    };

    const handleClickCapture = (e: ReactMouseEvent<HTMLDivElement>) => {
        if (suppressClickRef.current) {
            suppressClickRef.current = false;
            e.preventDefault();
            e.stopPropagation();
        }
    };

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        setActiveId(null);
        onDragEnd(event);
    };

    const activeTag = tags.find((t) => t.id === activeId);

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <div
                ref={scrollContainerRef}
                onPointerDown={handlePointerDown}
                onClickCapture={handleClickCapture}
                style={showTagManager ? undefined : { touchAction: 'pan-x pan-y' }}
                className={`mb-5 flex items-center gap-2 pb-2 pt-1 px-0 scrollbar-hide select-none sm:mb-8 sm:gap-3 sm:pb-3 sm:pt-2 sm:px-1 ${
                    showTagManager
                        ? 'flex-wrap overflow-visible'
                        : 'overflow-x-auto cursor-grab [&_button]:cursor-grab'
                } ${isDragScrolling ? 'cursor-grabbing [&_button]:cursor-grabbing' : ''}`}
            >
                {/* Recommendation Tag — non-draggable, rendered before sortable tags */}
                {recommendTag && (
                    <div className="relative flex-shrink-0">
                        <button
                            type="button"
                            onClick={recommendTag.onSelect}
                            className={`
                                px-6 py-2.5 text-sm font-semibold transition-all whitespace-nowrap rounded-[var(--radius-full)] cursor-pointer select-none flex items-center gap-1.5
                                ${recommendTag.isSelected
                                    ? 'bg-[var(--accent-color)] text-white shadow-md scale-105'
                                    : 'bg-[var(--glass-bg)] backdrop-blur-xl text-[var(--text-color)] border border-[var(--glass-border)] hover:border-[var(--accent-color)] hover:scale-105'
                                }
                            `}
                        >
                            <Icons.Sparkles size={14} />
                            {recommendationLabel}
                        </button>
                    </div>
                )}
                <SortableContext
                    items={tags.map((t) => t.id)}
                    strategy={showTagManager ? rectSortingStrategy : horizontalListSortingStrategy}
                >
                    {tags.map((tag) => (
                        <SortableTag
                            key={tag.id}
                            tag={tag}
                            selectedTag={selectedTag}
                            showTagManager={showTagManager}
                            onTagSelect={onTagSelect}
                            onTagDelete={onTagDelete}
                        />
                    ))}
                </SortableContext>
            </div>

            <DragOverlay>
                {activeId && activeTag ? (
                    <div className="relative flex-shrink-0 animate-jiggle">
                        <button className="px-6 py-2.5 text-sm font-semibold whitespace-nowrap rounded-[var(--radius-full)] bg-[var(--accent-color)] text-white shadow-xl scale-110 cursor-grabbing border border-transparent">
                            {activeTagLabel}
                        </button>
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}
