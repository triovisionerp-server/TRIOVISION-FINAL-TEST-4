'use client';

import React from 'react';
import { Package, AlertCircle } from 'lucide-react';

export default function StorePage() {
  return (
    <div className="space-y-8 font-sans text-white">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center border border-orange-500/30">
           <Package className="w-6 h-6 text-orange-400" />
        </div>
        <div>
           <h1 className="text-3xl font-bold tracking-tight">Store Management</h1>
           <p className="text-zinc-400">Inventory & Material Requests</p>
        </div>
      </div>

      <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10 border-dashed">
          <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p className="text-zinc-500">Store module coming soon.</p>
      </div>
    </div>
  );
}