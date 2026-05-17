'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Activity, Package, FileText, Scissors, Cpu, 
  Disc, Box, Clock, Layers, BarChart3, 
  CheckCircle2, AlertTriangle, PlayCircle, ArrowRight
} from 'lucide-react';

export default function DashboardPrincipal() {
  // Dados fictícios simulando o estado real do chão de fábrica para alimentar o visual
  const resumoSetores = [
    { 
      name: "Corte (Seccionadora)", 
      status: "Em Operação", 
      corStatus: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      detalhe: "Plano de corte #104 ativo", 
      eficiencia: "92%",
      href: "/corte" 
    },
    { 
      name: "Coladeira de Borda", 
      status: "Gargalo Crítico", 
      corStatus: "text-amber-400 bg-amber-500/10 border-amber-500/20",
      detalhe: "Lote de 2.000 armários em processamento", 
      eficiencia: "78%",
      href: "/coladeira" 
    },
    { 
      name: "Furação (CNC)", 
      status: "Aguardando Lote", 
      corStatus: "text-blue-400 bg-blue-500/10 border-blue-500/20",
      detalhe: "Setup preparado para o armário padrão", 
      eficiencia: "- -",
      href: "/furacao" 
    },
    { 
      name: "Embalagem & Expedição", 
      status: "Estável", 
      corStatus: "text-slate-400 bg-slate-800/50 border-slate-700/50",
      detalhe: "Último carregamento: Carga 04 liberada", 
      eficiencia: "95%",
      href: "/embalagem" 
    },
  ];

  const alertasCriticos = [
    { id: 1, setor: "Matéria Prima", msg: "Estoque de Fita de Borda Branca 0.45mm abaixo do limite de segurança.", tipo: "erro" },
    { id: 2, setor: "PCP / Prazos", msg: "Pedido #4002 (Móveis Planejados) exige simulação de Turno Noturno para cumprir a meta.", tipo: "alerta" }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 p-6 font-sans">
      
      {/* TOPO DA TORRE DE CONTROLE */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 border-b border-slate-900 pb-5 gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-500 font-bold text-xs tracking-widest uppercase">
            <Activity className="w-4 h-4 text-blue-500 animate-pulse" /> PULSO • FLUXO GLOBAL
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight mt-1">Painel Central de Monitoramento</h1>
        </div>
        <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-xs text-slate-400 flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-slate-200 font-semibold">Linha de Produção Online</span>
          </div>
        </div>
      </header>

      {/* SEÇÃO DE ALERTAS RÁPIDOS */}
      {alertasCriticos.length > 0 && (
        <div className="mb-8 space-y-3">
          {alertasCriticos.map((alerta) => (
            <div 
              key={alerta.id} 
              className={`p-4 rounded-xl border text-xs flex items-start gap-3 ${
                alerta.tipo === 'erro' 
                  ? 'bg-red-950/20 border-red-900/40 text-red-300' 
                  : 'bg-amber-950/20 border-amber-900/40 text-amber-300'
              }`}
            >
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400" />
              <div>
                <span className="font-bold uppercase tracking-wider text-[10px] mr-2 px-1.5 py-0.5 rounded bg-slate-950/60 border border-slate-800/40">
                  {alerta.setor}
                </span>
                {alerta.msg}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* BOAS-VINDAS / RESUMO DE PEDIDOS ACUMULADOS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-blue-500 group-hover:opacity-20 transition-opacity">
            <FileText className="w-24 h-24" />
          </div>
          <span className="text-xs text-slate-400 block mb-1 uppercase font-semibold">Pedidos Ativos no Mês</span>
          <span className="text-4xl font-black text-slate-100">14 <span className="text-xs font-normal text-slate-500">Lotes Industriais</span></span>
          <Link href="/pedidos" className="text-blue-400 text-xs font-medium flex items-center gap-1 mt-4 hover:text-blue-300 transition-colors">
            Gerenciar carteira de pedidos <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-emerald-500 group-hover:opacity-20 transition-opacity">
            <Clock className="w-24 h-24" />
          </div>
          <span className="text-xs text-slate-400 block mb-1 uppercase font-semibold">Prazos e Gargalos</span>
          <span className="text-4xl font-black text-emerald-400">96,4%</span>
          <p className="text-[11px] text-slate-500 mt-1">Índice de assertividade na entrega física</p>
          <Link href="/prazo" className="text-emerald-400 text-xs font-medium flex items-center gap-1 mt-2 hover:text-emerald-300 transition-colors">
            Simular projeção de prazos <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-amber-500 group-hover:opacity-20 transition-opacity">
            <Layers className="w-24 h-24" />
          </div>
          <span className="text-xs text-slate-400 block mb-1 uppercase font-semibold">Matéria-Prima Alocada</span>
          <span className="text-4xl font-black text-amber-400">82 <span className="text-xs font-normal text-slate-500">MDF Chapas/Dia</span></span>
          <Link href="/materia-prima" className="text-amber-400 text-xs font-medium flex items-center gap-1 mt-4 hover:text-amber-300 transition-colors">
            Ver balanço de estoque <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* MONITOR DE FLUXO DOS SETORES */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 mb-5 pb-2 border-b border-slate-800">
          Status em Tempo Real por Setor da Fábrica
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resumoSetores.map((setor) => (
            <div 
              key={setor.name} 
              className="bg-slate-950 border border-slate-800/80 rounded-xl p-5 hover:border-slate-700 transition-all flex flex-col justify-between"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-200">{setor.name}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">{setor.detalhe}</p>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border font-mono ${setor.corStatus}`}>
                  {setor.status}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-slate-900 pt-3 mt-2">
                <div className="text-xs text-slate-500">
                  Eficiência: <span className="text-slate-300 font-bold">{setor.eficiencia}</span>
                </div>
                <Link 
                  href={setor.href} 
                  className="text-xs font-semibold text-blue-500 hover:text-blue-400 transition-colors flex items-center gap-1"
                >
                  Abrir Módulo <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BOTÃO RÁPIDO PARA MONITORAMENTO MAPA DA LINHA */}
      <div className="mt-6 bg-gradient-to-r from-blue-950/30 to-slate-900 border border-blue-900/40 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400 border border-blue-500/20">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Acompanhamento e Metas de Produção</h4>
            <p className="text-xs text-slate-400">Compare os gráficos do planejado versus o que foi realmente filetado no dia.</p>
          </div>
        </div>
        <Link 
          href="/acompanhamento" 
          className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2 shadow-lg shadow-blue-950/50 w-full sm:w-auto justify-center"
        >
          <PlayCircle className="w-4 h-4" /> Ver Gráficos de Acompanhamento
        </Link>
      </div>

    </div>
  );
}