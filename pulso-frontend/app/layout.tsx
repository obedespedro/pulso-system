'use client';

import React, { useState } from "react";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Activity, Package, FileText, Scissors, Cpu, 
  Disc, Box, Clock, Layers, BarChart3, Menu, X 
} from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [menuAberto, setMenuAberto] = useState(false);

  const menuItems = [
    { name: "Dashboard", href: "/", icon: <Activity className="w-4 h-4" /> },
    { name: "Produtos", href: "/produtos", icon: <Package className="w-4 h-4" /> },
    { name: "Pedidos", href: "/pedidos", icon: <FileText className="w-4 h-4" /> },
    { name: "Corte", href: "/corte", icon: <Scissors className="w-4 h-4" /> },
    { name: "Coladeira", href: "/coladeira", icon: <Cpu className="w-4 h-4" /> },
    { name: "Furação", href: "/furacao", icon: <Disc className="w-4 h-4" /> },
    { name: "Embalagem", href: "/embalagem", icon: <Box className="w-4 h-4" /> },
    { name: "Prazo", href: "/prazo", icon: <Clock className="w-4 h-4" /> },
    { name: "Matéria Prima", href: "/materia-prima", icon: <Layers className="w-4 h-4" /> },
    { name: "Acompanhamento", href: "/acompanhamento", icon: <BarChart3 className="w-4 h-4" /> },
  ];

  return (
    <html lang="pt-BR">
      <body className={`${inter.className} bg-slate-950 text-slate-50 min-h-screen antialiased flex flex-col lg:flex-row relative overflow-x-hidden`}>
        
        {/* BARRA SUPERIOR FIXA - MOBILE */}
        <div className="lg:hidden w-full bg-slate-900 border-b border-slate-800 h-14 fixed top-0 left-0 z-30 flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-500 animate-pulse" />
            <span className="font-black text-base tracking-wider text-slate-100">PULSO</span>
          </div>
          <button 
            type="button"
            onClick={() => setMenuAberto(true)}
            className="p-2 text-slate-400 hover:text-slate-100 focus:outline-none bg-slate-800/50 rounded-lg border border-slate-700/40"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* SIDEBAR - DESKTOP */}
        <aside className="hidden lg:flex w-64 bg-slate-900 border-r border-slate-800 flex-col fixed h-full top-0 left-0 z-20">
          <div className="p-5 border-b border-slate-800 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-500 animate-pulse" />
            <span className="font-black text-lg tracking-wider text-slate-100">PULSO</span>
          </div>
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              const ativo = pathname === item.href;
              return (
                <Link 
                  key={item.name} 
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    ativo 
                      ? 'text-white bg-blue-600 font-bold' 
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`}
                >
                  {item.icon}
                  {item.name}
                </Link>
              );
            })}
          </nav>
          <div className="p-4 border-t border-slate-800 text-[10px] text-slate-500 text-center">
            PULSO Flow v1.0 • 2026
          </div>
        </aside>

        {/* SIDEBAR DESLIZANTE - MOBILE */}
        {menuAberto && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div 
              onClick={() => setMenuAberto(false)}
              className="fixed inset-0 bg-black/80 transition-opacity"
            />
            
            <aside className="relative top-0 left-0 h-full w-64 bg-slate-900 border-r border-slate-800 flex flex-col z-50">
              <div className="p-5 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-500 animate-pulse" />
                  <span className="font-black text-lg tracking-wider text-slate-100">PULSO</span>
                </div>
                <button 
                  type="button"
                  onClick={() => setMenuAberto(false)}
                  className="p-2 text-slate-400 hover:text-slate-100 focus:outline-none"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {menuItems.map((item) => {
                  const ativo = pathname === item.href;
                  return (
                    <Link 
                      key={item.name} 
                      href={item.href}
                      onClick={() => setMenuAberto(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        ativo 
                          ? 'text-white bg-blue-600 font-bold' 
                          : 'text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      {item.icon}
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
              <div className="p-4 border-t border-slate-800 text-[10px] text-slate-500 text-center">
                PULSO Flow v1.0
              </div>
            </aside>
          </div>
        )}

        {/* CORPO DE CONTEÚDO */}
        <div className="flex-1 lg:pl-64 w-full min-h-screen pt-14 lg:pt-0 block box-border">
          <main className="w-full">
            {children}
          </main>
        </div>

      </body>
    </html>
  );
}