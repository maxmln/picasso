"use client";

import Link from "next/link";
import { CubeTransparentIcon, ArrowRightIcon } from "@heroicons/react/24/outline";

interface Architecture {
  id: string;
  name: string;
  description: string;
  componentCount: number;
  updatedAt: Date;
}

interface ArchitectureListProps {
  architectures: Architecture[];
}

export default function ArchitectureList({ architectures }: ArchitectureListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {architectures.map((arch) => (
        <Link
          key={arch.id}
          href={`/dashboard/architecture/${arch.id}`}
          className="group block bg-[var(--dashboard-card)] border border-[var(--dashboard-border)] rounded-xl p-5 hover:bg-[var(--dashboard-card-hover)] transition-all duration-200"
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="w-11 h-11 rounded-xl bg-[var(--dashboard-accent)]/15 flex items-center justify-center text-[var(--dashboard-accent)] flex-shrink-0">
              <CubeTransparentIcon className="w-6 h-6" />
            </div>
            <span className="text-xs text-[var(--dashboard-muted)] flex-shrink-0">
              {new Date(arch.updatedAt).toLocaleDateString()}
            </span>
          </div>
          <h3 className="font-semibold text-[var(--dashboard-text)] mb-1.5 group-hover:text-[var(--dashboard-accent)] transition-colors">
            {arch.name}
          </h3>
          <p className="text-sm text-[var(--dashboard-muted)] line-clamp-2 mb-4">
            {arch.description}
          </p>
          <div className="flex items-center gap-4 pt-4 border-t border-[var(--dashboard-border)]">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-[var(--dashboard-muted)] block">
                Components
              </span>
              <span className="text-sm font-semibold text-[var(--dashboard-text)]">
                {arch.componentCount}
              </span>
            </div>
            <ArrowRightIcon className="w-5 h-5 text-[var(--dashboard-muted)] ml-auto group-hover:text-[var(--dashboard-accent)] group-hover:translate-x-0.5 transition-all" />
          </div>
        </Link>
      ))}
    </div>
  );
}
