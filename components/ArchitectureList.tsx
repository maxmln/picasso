"use client";

import { useState } from "react";
import Link from "next/link";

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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {architectures.map((arch) => (
        <Link
          key={arch.id}
          href={`/dashboard/architecture/${arch.id}`}
          className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-gray-600 transition-colors cursor-pointer"
        >
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-xl font-semibold text-white">{arch.name}</h3>
            <span className="text-xs text-gray-400">
              {new Date(arch.updatedAt).toLocaleDateString()}
            </span>
          </div>
          <p className="text-gray-400 text-sm mb-4 line-clamp-2">{arch.description}</p>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span>{arch.componentCount} components</span>
          </div>
        </Link>
      ))}
    </div>
  );
}


