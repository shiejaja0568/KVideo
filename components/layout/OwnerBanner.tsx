'use client';

import { siteConfig } from '@/lib/config/site-config';

interface OwnerBannerProps {
    isPremiumMode?: boolean;
}

export function OwnerBanner({ isPremiumMode = false }: OwnerBannerProps) {
    return (
        <div className="max-w-7xl mx-auto px-4 mt-4">
            <section className="relative overflow-hidden rounded-[var(--radius-2xl)] h-40 sm:h-56 border border-[var(--glass-border)] shadow-[var(--shadow-sm)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src="/owner.svg"
                    alt="站長"
                    className="absolute inset-0 w-full h-full object-cover object-[center_22%]"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
                <div className="absolute inset-2 sm:inset-3 rounded-[calc(var(--radius-2xl)-4px)] border border-amber-400/50 pointer-events-none" />
                <div className="relative h-full flex flex-col justify-center px-5 sm:px-10 text-white">
                    <h2 className="text-2xl sm:text-4xl font-bold tracking-wide drop-shadow">{siteConfig.name}</h2>
                    <p className="mt-1 sm:mt-2 text-sm sm:text-base text-amber-200/95 drop-shadow">
                        {isPremiumMode ? '站長親自坐鎮 · 私人珍藏 · 普渡眾生' : '站長親自坐鎮 · 無廣告 · 普渡眾生'}
                    </p>
                </div>
                <div className="absolute right-4 sm:right-8 bottom-4 sm:bottom-6 flex items-end gap-2 sm:gap-3">
                    <span className="hidden sm:block text-amber-100/90 text-sm tracking-[0.35em] drop-shadow [writing-mode:vertical-rl]">
                        取經路上 · 有片看
                    </span>
                    <span className="flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14 rounded-md bg-red-700/95 text-white font-bold text-[11px] sm:text-sm leading-tight text-center shadow-lg rotate-3 border border-red-300/60">
                        帥爸<br />爸印
                    </span>
                </div>
            </section>
        </div>
    );
}
