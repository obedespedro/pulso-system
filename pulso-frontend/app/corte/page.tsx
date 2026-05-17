'use client';

import React, { useState, useEffect } from 'react';
import { 
  Cpu, FileSpreadsheet, Settings, RefreshCw, BarChart3, HelpCircle, FileText, Keyboard
} from 'lucide-react';

// Tipo para controlar quais dias da semana estão ativos em cada recurso
type DiasAtivos = {
  seg: boolean;
  ter: boolean;
  qua: boolean;
  qui: boolean;
  sex: boolean;
};

type ItemPedido = {
  id: string;
  produtoId: string;
  nomeExibicao: string;
  corMdf: string;
  quantidade: number;
};

type PedidoFabrica = {
  id: string;
  numeroPedido: string;
  cliente: string;
  prazoCarregamento: string;
  itens: ItemPedido[];
  totalChapasComPerda: number;
  totalMetrosFilete: number;
};

export default function CortePage() {
  // Função auxiliar segura para ler dados síncronos do localStorage
  const obterDadoInicialNum = (chave: string, valorPadrao: number): number => {
    if (typeof window !== 'undefined') {
      const salvo = localStorage.getItem(chave);
      return salvo ? Number(salvo) : valorPadrao;
    }
    return valorPadrao;
  };

  const obterDadoInicialBool = (chave: string, valorPadrao: boolean): boolean => {
    if (typeof window !== 'undefined') {
      const salvo = localStorage.getItem(chave);
      return salvo ? salvo === 'true' : valorPadrao;
    }
    return valorPadrao;
  };

  const obterDadoInicialDias = (chave: string): DiasAtivos => {
    const padrao = { seg: true, ter: true, qua: true, qui: true, sex: true };
    if (typeof window !== 'undefined') {
      const salvo = localStorage.getItem(chave);
      return salvo ? JSON.parse(salvo) : padrao;
    }
    return padrao;
  };

  // --- CONTROLE DE MODO DE ENTRADA ---
  const [modoEntrada, setModoEntrada] = useState<'importar' | 'manual'>('importar');
  const [listaPedidos, setListaPedidos] = useState<PedidoFabrica[]>([]);
  const [pedidoSelecionadoId, setPedidoSelecionadoId] = useState<string>('');
  const [chapasManuais, setChapasManuais] = useState<number>(50);

  // 1. Estados dos Inputs da Simulação (Configurado com 2750x1850 = 5.0875 m²)
  const [chapasPorHora, setChapasPorHora] = useState<number>(() => obterDadoInicialNum('pulso_corte_chapasPorHora', 6));
  const [m2PorChapa, setM2PorChapa] = useState<number>(() => obterDadoInicialNum('pulso_corte_m2PorChapa', 5.0875));
  const [horasTurnoBase, setHorasTurnoBase] = useState<number>(() => obterDadoInicialNum('pulso_corte_horasTurnoBase', 9));

  // Checkboxes Principais de Ativação dos Recursos
  const [revAlmoco, setRevAlmoco] = useState<boolean>(() => obterDadoInicialBool('pulso_corte_revAlmoco', false));
  const [horaExtraDia, setHoraExtraDia] = useState<boolean>(() => obterDadoInicialBool('pulso_corte_horaExtraDia', false));
  const [noturno, setNoturno] = useState<boolean>(() => obterDadoInicialBool('pulso_corte_noturno', false));
  const [horaExtraNoite, setHoraExtraNoite] = useState<boolean>(() => obterDadoInicialBool('pulso_corte_horaExtraNoite', false));
  const [sabado5h, setSabado5h] = useState<boolean>(() => obterDadoInicialBool('pulso_corte_sabado5h', false));

  // Estados dos Dias Escolhidos para cada Recurso
  const [diasAlmoco, setDiasAlmoco] = useState<DiasAtivos>(() => obterDadoInicialDias('pulso_corte_diasAlmoco'));
  const [diasHEDia, setDiasHEDia] = useState<DiasAtivos>(() => obterDadoInicialDias('pulso_corte_diasHEDia'));
  const [diasNoturno, setDiasNoturno] = useState<DiasAtivos>(() => obterDadoInicialDias('pulso_corte_diasNoturno'));
  const [diasHENoite, setDiasHENoite] = useState<DiasAtivos>(() => obterDadoInicialDias('pulso_corte_diasHENoite'));

  // 2. Estados dos Resultados Calculados e Carga Pendente
  const [chapasNecessariasTotal, setChapasNecessariasTotal] = useState<number>(0);
  const [chapasSemanaisMax, setChapasSemanaisMax] = useState<number>(0);
  const [textoPrazoCorte, setTextoPrazoCorte] = useState<string>('0 Horas');
  const [horasTrabalhadasDiaNormal, setHorasTrabalhadasDiaNormal] = useState<number>(9);
  const [chapasDiaNormal, setChapasDiaNormal] = useState<number>(0);

  // --- CARREGAR PEDIDOS DISPONÍVEIS ---
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const salvos = localStorage.getItem('pulso_pedidos_fabrica');
      if (salvos) {
        const dados = JSON.parse(salvos);
        setListaPedidos(dados);
        if (dados.length > 0) {
          setPedidoSelecionadoId(dados[0].id);
        }
      }
    }
  }, []);

  // --- GRAVAÇÃO AUTOMÁTICA EM TEMPO REAL ---
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('pulso_corte_chapasPorHora', String(chapasPorHora));
      localStorage.setItem('pulso_corte_m2PorChapa', String(m2PorChapa));
      localStorage.setItem('pulso_corte_horasTurnoBase', String(horasTurnoBase));
      localStorage.setItem('pulso_corte_revAlmoco', String(revAlmoco));
      localStorage.setItem('pulso_corte_horaExtraDia', String(horaExtraDia));
      localStorage.setItem('pulso_corte_noturno', String(noturno));
      localStorage.setItem('pulso_corte_horaExtraNoite', String(horaExtraNoite));
      localStorage.setItem('pulso_corte_sabado5h', String(sabado5h));

      localStorage.setItem('pulso_corte_diasAlmoco', JSON.stringify(diasAlmoco));
      localStorage.setItem('pulso_corte_diasHEDia', JSON.stringify(diasHEDia));
      localStorage.setItem('pulso_corte_diasNoturno', JSON.stringify(diasNoturno));
      localStorage.setItem('pulso_corte_diasHENoite', JSON.stringify(diasHENoite));
    }
  }, [chapasPorHora, m2PorChapa, horasTurnoBase, revAlmoco, horaExtraDia, noturno, horaExtraNoite, sabado5h, diasAlmoco, diasHEDia, diasNoturno, diasHENoite]);

  // 3. Motor de Cálculo Integrado com Simulação de Calendário PCP
  useEffect(() => {
    let quantidadeDeChapasAlvo = 0;

    if (modoEntrada === 'importar') {
      // Pega o número de chapas calculado do pedido selecionado
      const pedidoEncontrado = listaPedidos.find(p => p.id === pedidoSelecionadoId);
      quantidadeDeChapasAlvo = pedidoEncontrado ? (pedidoEncontrado.totalChapasComPerda || 0) : 0;
    } else {
      // Pega a quantidade digitada na caixinha manual
      quantidadeDeChapasAlvo = Number(chapasManuais) || 0;
    }

    setChapasNecessariasTotal(quantidadeDeChapasAlvo);

    let horasDiaNormal = Number(horasTurnoBase);
    if (horaExtraDia) horasDiaNormal += 2.0;
    if (noturno) {
      horasDiaNormal += 8.0;
      if (horaExtraNoite) horasDiaNormal += 2.0;
    }
    setHorasTrabalhadasDiaNormal(horasDiaNormal);

    const capChapasDiariaMedia = horasDiaNormal * chapasPorHora;
    setChapasDiaNormal(capChapasDiariaMedia);

    const mapDias: (keyof DiasAtivos)[] = ['seg', 'ter', 'qua', 'qui', 'sex'];
    let capSemanalAcumuladaChapas = 0;

    for (let d = 0; d < 5; d++) {
      const diaNome = mapDias[d];
      let horasDesteDia = Number(horasTurnoBase);

      if (horaExtraDia && diasHEDia[diaNome]) horasDesteDia += 2.0;
      if (revAlmoco && diasAlmoco[diaNome]) horasDesteDia += 1.0;
      if (noturno && diasNoturno[diaNome]) {
        horasDesteDia += 8.0;
        if (horaExtraNoite && diasHENoite[diaNome]) horasDesteDia += 2.0;
      }
      capSemanalAcumuladaChapas += (horasDesteDia * chapasPorHora);
    }

    if (sabado5h) {
      capSemanalAcumuladaChapas += (5.0 * chapasPorHora);
    }
    setChapasSemanaisMax(capSemanalAcumuladaChapas);

    if (capSemanalAcumuladaChapas > 0 && quantidadeDeChapasAlvo > 0) {
      let numChapasRestantes = quantidadeDeChapasAlvo;
      let diasSimulados = 0;
      let flagPrazoFechado = false;

      while (numChapasRestantes > 0) {
        diasSimulados++;

        if (diasSimulados % 6 === 0) {
          if (sabado5h) {
            const prodChapasSabado = 5.0 * chapasPorHora;
            if (numChapasRestantes <= prodChapasSabado) {
              const horasRestantesSabado = numChapasRestantes / chapasPorHora;
              setTextoPrazoCorte(`${diasSimulados - 1} Dias + ${horasRestantesSabado.toFixed(1)}h no Sábado`);
              numChapasRestantes = 0;
              flagPrazoFechado = true;
              break;
            } else {
              numChapasRestantes -= prodChapasSabado;
            }
          } else {
            continue;
          }
        } else {
          const ind = (diasSimulados % 6) - 1;
          const diaNome = mapDias[ind];

          let horasDesteDia = Number(horasTurnoBase);
          if (horaExtraDia && diasHEDia[diaNome]) horasDesteDia += 2.0;
          if (revAlmoco && diasAlmoco[diaNome]) horasDesteDia += 1.0;
          if (noturno && diasNoturno[diaNome]) {
            horasDesteDia += 8.0;
            if (horaExtraNoite && diasHENoite[diaNome]) horasDesteDia += 2.0;
          }

          const prodChapasDesteDia = horasDesteDia * chapasPorHora;

          if (numChapasRestantes <= prodChapasDesteDia) {
            const fracaoDoDia = numChapasRestantes / prodChapasDesteDia;
            const totalDiasFinais = (diasSimulados - 1) + fracaoDoDia;

            if (totalDiasFinais < 1.0) {
              const horasUteisPuras = quantidadeDeChapasAlvo / chapasPorHora;
              setTextoPrazoCorte(`${horasUteisPuras.toFixed(1)} Horas Úteis`);
            } else {
              setTextoPrazoCorte(`${totalDiasFinais.toFixed(1)} Dias Úteis`);
            }

            numChapasRestantes = 0;
            flagPrazoFechado = true;
            break;
          } else {
            numChapasRestantes -= prodChapasDesteDia;
          }
        }

        if (diasSimulados > 150) break;
      }

      if (!flagPrazoFechado && diasSimulados > 6) {
        const sabadosContados = Math.floor(diasSimulados / 6);
        setTextoPrazoCorte(`${diasSimulados} Dias (Inclui ${sabadosContados} Sáb.)`);
      }

    } else {
      setTextoPrazoCorte('0 Horas');
    }

  }, [modoEntrada, pedidoSelecionadoId, listaPedidos, chapasManuais, chapasPorHora, m2PorChapa, horasTurnoBase, revAlmoco, horaExtraDia, diasHEDia, noturno, diasNoturno, horaExtraNoite, diasHENoite, sabado5h]);

  const resetarCapacidadeCorte = () => {
    setChapasPorHora(6);
    setM2PorChapa(5.0875);
    setHorasTurnoBase(9);
  };

  const alternarDia = (recurso: string, dia: keyof DiasAtivos) => {
    if (recurso === 'almoco') setDiasAlmoco(prev => ({ ...prev, [dia]: !prev[dia] }));
    if (recurso === 'hedia') setDiasHEDia(prev => ({ ...prev, [dia]: !prev[dia] }));
    if (recurso === 'noturno') setDiasNoturno(prev => ({ ...prev, [dia]: !prev[dia] }));
    if (recurso === 'henoite') setDiasHENoite(prev => ({ ...prev, [dia]: !prev[dia] }));
  };

  const RenderBotoesDias = ({ recurso, estadoDias }: { recurso: string, estadoDias: DiasAtivos }) => {
    const mapDiasLabel: { key: keyof DiasAtivos; label: string }[] = [
      { key: 'seg', label: 'Seg' },
      { key: 'ter', label: 'Ter' },
      { key: 'qua', label: 'Qua' },
      { key: 'qui', label: 'Qui' },
      { key: 'sex', label: 'Sex' },
    ];

    return (
      <div className="flex flex-wrap gap-1.5 mt-2 pt-1 border-t border-slate-800/40">
        {mapDiasLabel.map((d) => (
          <button
            key={d.key}
            type="button"
            onClick={() => alternarDia(recurso, d.key)}
            className={`px-2.5 py-1 text-[10px] font-bold rounded uppercase transition-colors ${
              estadoDias[d.key]
                ? 'bg-blue-600 text-white border border-blue-500'
                : 'bg-slate-950 text-slate-500 border border-slate-800 hover:text-slate-400'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="w-full bg-slate-950 text-slate-50 p-4 md:p-6 font-sans block box-border overflow-x-hidden">
      
      {/* TOPO */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-slate-900 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-500 font-bold text-xs tracking-widest uppercase">
            <Cpu className="w-4 h-4" /> PULSO • CAPACIDADE DE PLANO
          </div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight mt-1">Gargalo Otimizado: Linha de Corte</h1>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded text-xs text-slate-400 w-full sm:w-auto overflow-hidden">
          <FileSpreadsheet className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          <span className="truncate">Cálculo Operacional Ativo</span>
        </div>
      </header>

      {/* ABA DE SELEÇÃO: IMPORTAR PEDIDO VS MANUAL */}
      <div className="grid grid-cols-2 gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800 mb-6 max-w-xl">
        <button
          type="button"
          onClick={() => setModoEntrada('importar')}
          className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold uppercase transition-all ${
            modoEntrada === 'importar'
              ? 'bg-blue-600 text-white border border-blue-500 shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" /> Importar dos Pedidos
        </button>
        <button
          type="button"
          onClick={() => setModoEntrada('manual')}
          className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold uppercase transition-all ${
            modoEntrada === 'manual'
              ? 'bg-blue-600 text-white border border-blue-500 shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Keyboard className="w-4 h-4" /> Inserir Manualmente
        </button>
      </div>

      {/* CAIXA DINÂMICA BASEADA NO MODO ESCOLHIDO */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl mb-6">
        {modoEntrada === 'importar' ? (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Selecione o Lote de Pedido Ativo:</label>
            {listaPedidos.length === 0 ? (
              <span className="text-xs font-medium text-amber-500 block p-1">Aviso: Nenhum pedido ativo encontrado no sistema. Use o modo manual ou crie pedidos.</span>
            ) : (
              <select
                value={pedidoSelecionadoId}
                onChange={(e) => setPedidoSelecionadoId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none"
              >
                {listaPedidos.map((p) => (
                  <option key={p.id} value={p.id}>
                    Pedido Nº {p.numeroPedido} — Cliente: {p.cliente} ({(p.totalChapasComPerda || 0).toFixed(1)} Chapas calculadas)
                  </option>
                ))}
              </select>
            )}
          </div>
        ) : (
          <div className="max-w-xs">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Digite a Quantidade de Chapas para o Corte:</label>
            <input
              type="number"
              min="1"
              value={chapasManuais}
              onChange={(e) => setChapasManuais(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 font-mono font-black text-blue-400 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        )}
      </div>

      {/* CONFIGURAÇÃO DA SECCIONADORA */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Capacidade de Corte (Chapas/Hora):</label>
          <input type="number" value={chapasPorHora || ''} onChange={(e) => setChapasPorHora(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm font-mono font-black text-blue-400 focus:outline-none" />
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">M² Média por Chapa (2750x1850):</label>
          <input type="number" step="0.0001" value={m2PorChapa || ''} onChange={(e) => setM2PorChapa(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm font-mono font-black text-slate-200 focus:outline-none" />
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Horas Úteis do Turno Base:</label>
          <input type="number" step="0.1" value={horasTurnoBase || ''} onChange={(e) => setHorasTurnoBase(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm font-mono font-black text-slate-200 focus:outline-none" />
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col justify-between border-l-4 border-l-amber-500">
          <span className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider">Capacidade Total / Turno</span>
          <div className="text-xl font-mono font-black text-amber-400 truncate">
            {Math.round(chapasPorHora * horasTurnoBase)} <span className="text-xs font-sans text-slate-400 font-normal">Chapas / Turno</span>
          </div>
        </div>
      </div>

      {/* ROTEIRO DA GRADE DE CORPO */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full block box-border">
        
        {/* OPERAÇÃO PCP */}
        <div className="space-y-6 lg:col-span-1 w-full block box-border">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Settings className="w-4 h-4" /> Simulação de Turnos (Corte)
              </h2>
              <button onClick={resetarCapacidadeCorte} className="text-slate-500 hover:text-slate-300">
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={revAlmoco} onChange={(e) => setRevAlmoco(e.target.checked)} className="rounded border-slate-800 text-blue-500 w-4 h-4 flex-shrink-0" />
                  <span className="text-xs font-bold text-slate-300">Revezamento de Almoço (+1h)</span>
                </label>
                {revAlmoco && <RenderBotoesDias recurso="almoco" estadoDias={diasAlmoco} />}
              </div>

              <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={horaExtraDia} onChange={(e) => setHoraExtraDia(e.target.checked)} className="rounded border-slate-800 text-blue-500 w-4 h-4 flex-shrink-0" />
                  <span className="text-xs font-bold text-slate-300">Hora Extra Diurna (+2h)</span>
                </label>
                {horaExtraDia && <RenderBotoesDias recurso="hedia" estadoDias={diasHEDia} />}
              </div>

              <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={noturno} onChange={(e) => setNoturno(e.target.checked)} className="rounded border-slate-800 text-blue-500 w-4 h-4 flex-shrink-0" />
                  <span className="text-xs font-bold text-slate-300">Turno Noturno Padrão (+8h)</span>
                </label>
                {noturno && <RenderBotoesDias recurso="noturno" estadoDias={diasNoturno} />}
              </div>

              <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={horaExtraNoite} onChange={(e) => setHoraExtraNoite(e.target.checked)} className="rounded border-slate-800 text-blue-500 w-4 h-4 flex-shrink-0" disabled={!noturno} />
                  <span className={`text-xs font-bold ${noturno ? 'text-slate-300' : 'text-slate-600'}`}>Hora Extra Noturna (+2h)</span>
                </label>
                {horaExtraNoite && noturno && <RenderBotoesDias recurso="henoite" estadoDias={diasHENoite} />}
              </div>

              <label className="flex items-center gap-3 p-3 bg-blue-950/10 border border-blue-900/30 rounded-lg cursor-pointer hover:bg-blue-950/20 transition-colors">
                <input type="checkbox" checked={sabado5h} onChange={(e) => setSabado5h(e.target.checked)} className="rounded border-slate-800 text-blue-500 w-4 h-4 flex-shrink-0" />
                <span className="text-xs font-bold text-amber-400">Sábado Letivo (07h às 12h • +5h)</span>
              </label>
            </div>
          </div>
        </div>

        {/* MONITOR DE RESULTADOS EM CHAPAS */}
        <div className="lg:col-span-2 space-y-6 w-full block box-border">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            <div className="bg-slate-900 border border-slate-800 p-4 md:p-6 rounded-xl border-l-4 border-l-emerald-500 min-w-0">
              <span className="text-xs text-slate-400 block mb-1 uppercase font-semibold tracking-wider">Prazo Estimado de Corte</span>
              <span className="text-2xl md:text-3xl font-black text-emerald-400 block break-words">{textoPrazoCorte}</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 md:p-6 rounded-xl border-l-4 border-l-blue-500 min-w-0">
              <span className="text-xs text-slate-400 block mb-1 uppercase font-semibold tracking-wider">Meta Semanal de Chapas</span>
              <span className="text-2xl md:text-3xl font-black text-blue-400 block truncate">{chapasSemanaisMax.toFixed(0)} un</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-4 w-full block box-border">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-500" /> Diagnóstico de Rendimento do Lote Atual
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800/80 text-center">
              <div className="min-w-0">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5 truncate">Chapas na Fila</div>
                <div className="text-sm md:text-base font-extrabold text-blue-400 truncate">{chapasNecessariasTotal.toFixed(1)} un</div>
              </div>
              <div className="min-w-0">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5 truncate">Ritmo de Trabalho</div>
                <div className="text-sm md:text-base font-extrabold text-slate-200 truncate">{chapasPorHora} ch/h</div>
              </div>
              <div className="min-w-0">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5 truncate">Capacidade/Dia</div>
                <div className="text-sm md:text-base font-extrabold text-amber-400 truncate">{chapasDiaNormal.toFixed(0)} ch</div>
              </div>
            </div>

            <div className="bg-blue-950/20 border border-blue-900/40 rounded-lg p-3 text-xs text-slate-400 flex items-start gap-2.5">
              <HelpCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-bold text-slate-200">Como funciona o seletor duplo?</span> Escolha **Importar dos Pedidos** para sincronizar o avanço com o lote explodido no sistema, ou use o modo **Inserir Manualmente** para realizar simulações livres de cabeceira digitando a quantidade de chapas do seu jeito.
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
} 