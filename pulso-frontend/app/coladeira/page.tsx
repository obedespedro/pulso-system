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

export default function ColadeiraPage() {
  // --- FUNÇÕES AUXILIARES DE LEITURA DO LOCALSTORAGE ---
  const obterDadoInicialNum = (chave: string, valorPadrao: number): number => {
    if (typeof window !== 'undefined') {
      const salvo = localStorage.getItem(chave);
      return salvo ? Number(salvo) : valorPadrao;
    }
    return valorPadrao;
  };

  const obterDadoInicialString = (chave: string, valorPadrao: string): string => {
    if (typeof window !== 'undefined') {
      const salvo = localStorage.getItem(chave);
      return salvo ? salvo : valorPadrao;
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
  
  // Input para o modo manual
  const [metrosManuais, setMetrosManuais] = useState<number>(1500);

  // --- PARÂMETROS DA MÁQUINA E OPERAÇÃO ---
  const [maquinaConfig, setMaquinaConfig] = useState<string>(() => obterDadoInicialString('pulso_cola_maquinaConfig', 'TOTAL'));
  const [capHoraMaqA, setCapHoraMaqA] = useState<number>(() => obterDadoInicialNum('pulso_capHoraMaqA', 225.19));
  const [capHoraMaqB, setCapHoraMaqB] = useState<number>(() => obterDadoInicialNum('pulso_capHoraMaqB', 180.00));
  const [horasTurnoBase, setHorasTurnoBase] = useState<number>(() => obterDadoInicialNum('pulso_horasTurnoBase', 9));

  // Checkboxes de Ativação de Turnos Extraordinários
  const [revAlmoco, setRevAlmoco] = useState<boolean>(() => obterDadoInicialBool('pulso_revAlmoco', false));
  const [horaExtraDia, setHoraExtraDia] = useState<boolean>(() => obterDadoInicialBool('pulso_horaExtraDia', false));
  const [noturno, setNoturno] = useState<boolean>(() => obterDadoInicialBool('pulso_noturno', false));
  const [horaExtraNoite, setHoraExtraNoite] = useState<boolean>(() => obterDadoInicialBool('pulso_horaExtraNoite', false));
  const [sabado5h, setSabado5h] = useState<boolean>(() => obterDadoInicialBool('pulso_sabado5h', false));

  // Configurações Semanais por Dia Útil
  const [diasAlmoco, setDiasAlmoco] = useState<DiasAtivos>(() => obterDadoInicialDias('pulso_diasAlmoco'));
  const [diasHEDia, setDiasHEDia] = useState<DiasAtivos>(() => obterDadoInicialDias('pulso_diasHEDia'));
  const [diasNoturno, setDiasNoturno] = useState<DiasAtivos>(() => obterDadoInicialDias('pulso_diasNoturno'));
  const [diasHENoite, setDiasHENoite] = useState<DiasAtivos>(() => obterDadoInicialDias('pulso_diasHENoite'));

  // --- ESTADOS DE RESULTADO CALCULADO ---
  const [metrosEmFila, setMetrosEmFila] = useState<number>(0);
  const [horasNecessariasTotal, setHorasNecessariasTotal] = useState<number>(0);
  const [textoPrazoFinal, setTextoPrazoFinal] = useState<string>('0 Horas');
  const [horasTrabalhadasDiaNormal, setHorasTrabalhadasDiaNormal] = useState<number>(9);
  const [capacidadeSemanalMetros, setCapacidadeSemanalMetros] = useState<number>(0);
  const [ritmoHoraCalculado, setRitmoHoraCalculado] = useState<number>(405.19);

  // --- CARREGAR PEDIDOS DISPONÍVEIS ---
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const pedsalvos = localStorage.getItem('pulso_pedidos_fabrica');
      if (pedsalvos) {
        const dadosPeds = JSON.parse(pedsalvos);
        setListaPedidos(dadosPeds);
        if (dadosPeds.length > 0) setPedidoSelecionadoId(dadosPeds[0].id);
      }
    }
  }, []);

  // --- PERSISTÊNCIA AUTOMÁTICA DAS CONFIGURAÇÕES ---
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('pulso_cola_maquinaConfig', maquinaConfig);
      localStorage.setItem('pulso_capHoraMaqA', String(capHoraMaqA));
      localStorage.setItem('pulso_capHoraMaqB', String(capHoraMaqB));
      localStorage.setItem('pulso_horasTurnoBase', String(horasTurnoBase));
      localStorage.setItem('pulso_revAlmoco', String(revAlmoco));
      localStorage.setItem('pulso_horaExtraDia', String(horaExtraDia));
      localStorage.setItem('pulso_noturno', String(noturno));
      localStorage.setItem('pulso_horaExtraNoite', String(horaExtraNoite));
      localStorage.setItem('pulso_sabado5h', String(sabado5h));

      localStorage.setItem('pulso_diasAlmoco', JSON.stringify(diasAlmoco));
      localStorage.setItem('pulso_diasHEDia', JSON.stringify(diasHEDia));
      localStorage.setItem('pulso_diasNoturno', JSON.stringify(diasNoturno));
      localStorage.setItem('pulso_diasHENoite', JSON.stringify(diasHENoite));
    }
  }, [maquinaConfig, capHoraMaqA, capHoraMaqB, horasTurnoBase, revAlmoco, horaExtraDia, noturno, horaExtraNoite, sabado5h, diasAlmoco, diasHEDia, diasNoturno, diasHENoite]);

  // --- ENGINE DE CÁLCULO DE CAPACIDADE E CALENDÁRIO ---
  useEffect(() => {
    let cargaMetrosTotais = 0;

    if (modoEntrada === 'importar') {
      const pedidoEncontrado = listaPedidos.find(p => p.id === pedidoSelecionadoId);
      if (pedidoEncontrado) {
        cargaMetrosTotais = pedidoEncontrado.totalMetrosFilete || 0;
      }
    } else {
      cargaMetrosTotais = Number(metrosManuais) || 0;
    }

    setMetrosEmFila(cargaMetrosTotais);

    // Define o ritmo de metros com base nas máquinas alocadas
    let ritmoTotalHoras = Number(capHoraMaqA);
    if (maquinaConfig === 'MAQ_B') {
      ritmoTotalHoras = Number(capHoraMaqB);
    } else if (maquinaConfig === 'TOTAL') {
      ritmoTotalHoras = Number(capHoraMaqA) + Number(capHoraMaqB);
    }
    setRitmoHoraCalculado(ritmoTotalHoras);

    const horasExigidasPcp = ritmoTotalHoras > 0 ? cargaMetrosTotais / ritmoTotalHoras : 0;
    setHorasNecessariasTotal(horasExigidasPcp);

    // Horas diárias em regime padrão
    let baseDia = Number(horasTurnoBase);
    if (horaExtraDia) baseDia += 2.0;
    if (noturno) {
      baseDia += 8.0;
      if (horaExtraNoite) baseDia += 2.0;
    }
    setHorasTrabalhadasDiaNormal(baseDia);

    // Simulação da Capacidade Máxima Semanal disponível
    const mapDias: (keyof DiasAtivos)[] = ['seg', 'ter', 'qua', 'qui', 'sex'];
    let horasDisponiveisNaSemana = 0;

    for (let i = 0; i < 5; i++) {
      const nomeDia = mapDias[i];
      let acumuladoDia = Number(horasTurnoBase);

      if (horaExtraDia && diasHEDia[nomeDia]) acumuladoDia += 2.0;
      if (revAlmoco && diasAlmoco[nomeDia]) acumuladoDia += 1.0;
      if (noturno && diasNoturno[nomeDia]) {
        acumuladoDia += 8.0;
        if (horaExtraNoite && diasHENoite[nomeDia]) acumuladoDia += 2.0;
      }
      horasDisponiveisNaSemana += acumuladoDia;
    }
    if (sabado5h) horasDisponiveisNaSemana += 5.0;
    setCapacidadeSemanalMetros(horasDisponiveisNaSemana * ritmoTotalHoras);

    // --- ALGORITMO DE PASSAGEM DOS DIAS (CALENDÁRIO DINÂMICO) ---
    if (horasExigidasPcp > 0 && ritmoTotalHoras > 0) {
      let horasRestantesFila = horasExigidasPcp;
      let diasPassados = 0;
      let fechouPrazo = false;

      while (horasRestantesFila > 0) {
        diasPassados++;

        if (diasPassados % 6 === 0) {
          if (sabado5h) {
            if (horasRestantesFila <= 5.0) {
              setTextoPrazoFinal(`${diasPassados - 1} Dias + ${horasRestantesFila.toFixed(1)}h no Sábado`);
              horasRestantesFila = 0;
              fechouPrazo = true;
              break;
            } else {
              horasRestantesFila -= 5.0;
            }
          } else {
            continue;
          }
        } else {
          const idx = (diasPassados % 6) - 1;
          const nomeDia = mapDias[idx];

          let tDisponivelHoje = Number(horasTurnoBase);
          if (horaExtraDia && diasHEDia[nomeDia]) tDisponivelHoje += 2.0;
          if (revAlmoco && diasAlmoco[nomeDia]) tDisponivelHoje += 1.0;
          if (noturno && diasNoturno[nomeDia]) {
            tDisponivelHoje += 8.0;
            if (horaExtraNoite && diasHENoite[nomeDia]) tDisponivelHoje += 2.0;
          }

          if (horasRestantesFila <= tDisponivelHoje) {
            const fracaoFinalDias = (diasPassados - 1) + (horasRestantesFila / tDisponivelHoje);
            if (fracaoFinalDias < 1.0) {
              setTextoPrazoFinal(`${horasExigidasPcp.toFixed(1)} Horas Úteis`);
            } else {
              setTextoPrazoFinal(`${fracaoFinalDias.toFixed(1)} Dias Úteis`);
            }
            horasRestantesFila = 0;
            fechouPrazo = true;
            break;
          } else {
            horasRestantesFila -= tDisponivelHoje;
          }
        }
        if (diasPassados > 150) break;
      }

      if (!fechouPrazo && diasPassados > 5) {
        setTextoPrazoFinal(`${diasPassados} Dias Corridos`);
      }
    } else {
      setTextoPrazoFinal('0 Horas');
    }

  }, [modoEntrada, pedidoSelecionadoId, listaPedidos, metrosManuais, maquinaConfig, capHoraMaqA, capHoraMaqB, horasTurnoBase, revAlmoco, horaExtraDia, diasHEDia, noturno, diasNoturno, horaExtraNoite, diasHENoite, sabado5h]);

  const resetarParametrosColadeira = () => {
    setCapHoraMaqA(225.19);
    setCapHoraMaqB(180.00);
    setHorasTurnoBase(9);
    setMaquinaConfig('TOTAL');
  };

  const alternarDiaSemana = (recurso: string, dia: keyof DiasAtivos) => {
    if (recurso === 'almoco') setDiasAlmoco(prev => ({ ...prev, [dia]: !prev[dia] }));
    if (recurso === 'hedia') setDiasHEDia(prev => ({ ...prev, [dia]: !prev[dia] }));
    if (recurso === 'noturno') setDiasNoturno(prev => ({ ...prev, [dia]: !prev[dia] }));
    if (recurso === 'henoite') setDiasHENoite(prev => ({ ...prev, [dia]: !prev[dia] }));
  };

  const RenderSeletorDias = ({ recurso, estadoDias }: { recurso: string, estadoDias: DiasAtivos }) => {
    const mapLabels: { key: keyof DiasAtivos; label: string }[] = [
      { key: 'seg', label: 'Seg' }, { key: 'ter', label: 'Ter' },
      { key: 'qua', label: 'Qua' }, { key: 'qui', label: 'Qui' },
      { key: 'sex', label: 'Sex' }
    ];

    return (
      <div className="flex flex-wrap gap-1.5 mt-2 pt-1 border-t border-slate-800/40">
        {mapLabels.map((d) => (
          <button
            key={d.key}
            type="button"
            onClick={() => alternarDiaSemana(recurso, d.key)}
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
      
      {/* HEADER */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-slate-900 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-500 font-bold text-xs tracking-widest uppercase">
            <Cpu className="w-4 h-4" /> PULSO • CAPACIDADE DE SETOR
          </div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight mt-1">Gargalo de Fábrica: Coladeira de Borda</h1>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded text-xs text-slate-400 w-full sm:w-auto overflow-hidden">
          <FileSpreadsheet className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          <span className="truncate">Cálculo de Filetes Automatizado</span>
        </div>
      </header>

      {/* ABAS DE ENTRADA */}
      <div className="grid grid-cols-2 gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800 mb-6 max-w-xl">
        <button
          type="button"
          onClick={() => setModoEntrada('importar')}
          className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold uppercase transition-all ${
            modoEntrada === 'importar' ? 'bg-blue-600 text-white border border-blue-500 shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" /> Importar dos Pedidos
        </button>
        <button
          type="button"
          onClick={() => setModoEntrada('manual')}
          className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold uppercase transition-all ${
            modoEntrada === 'manual' ? 'bg-blue-600 text-white border border-blue-500 shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Keyboard className="w-4 h-4" /> Inserir Manualmente
        </button>
      </div>

      {/* PAINEL DINÂMICO DE FILA */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl mb-6">
        {modoEntrada === 'importar' ? (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Selecione o Lote do Pedido:</label>
            {listaPedidos.length === 0 ? (
              <span className="text-xs font-medium text-amber-500 block p-1">Nenhum pedido ativo cadastrado. Crie um lote ou use a inserção manual ao lado.</span>
            ) : (
              <select
                value={pedidoSelecionadoId}
                onChange={(e) => setPedidoSelecionadoId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none"
              >
                {listaPedidos.map((p) => (
                  <option key={p.id} value={p.id}>
                    Pedido Nº {p.numeroPedido} — Cliente: {p.cliente} ({p.totalMetrosFilete.toFixed(0)} metros lineares calculados)
                  </option>
                ))}
              </select>
            )}
          </div>
        ) : (
          <div className="max-w-xs">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Metragem Total de Fita de Borda (Metros):</label>
            <input
              type="number"
              min="1"
              value={metrosManuais}
              onChange={(e) => setMetrosManuais(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 font-mono font-black text-blue-400 text-sm focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* PARÂMETROS OPERACIONAIS DO SETOR COM OPÇÃO DE ALOCAÇÃO */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Capacidade Máquina A (Metros/h):</label>
          <input type="number" step="0.01" value={capHoraMaqA || ''} onChange={(e) => setCapHoraMaqA(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm font-mono font-black text-blue-400 focus:outline-none" />
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Capacidade Máquina B (Metros/h):</label>
          <input type="number" step="0.01" value={capHoraMaqB || ''} onChange={(e) => setCapHoraMaqB(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm font-mono font-black text-slate-200 focus:outline-none" />
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Horas Úteis do Turno Base:</label>
          <input type="number" step="0.1" value={horasTurnoBase || ''} onChange={(e) => setHorasTurnoBase(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm font-mono font-black text-slate-200 focus:outline-none" />
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Alocação de Coladeiras:</label>
          <select value={maquinaConfig} onChange={(e) => setMaquinaConfig(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-200 focus:outline-none">
            <option value="MAQ_A">Utilizar Apenas Máquina A</option>
            <option value="MAQ_B">Utilizar Apenas Máquina B</option>
            <option value="TOTAL">Utilizar Ambas em Paralelo (A + B)</option>
          </select>
        </div>
      </div>

      {/* GRADE CENTRAL DE DETALHES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full block box-border">
        
        {/* COLUNA DE CONTROLE DE TURNOS DO SETOR */}
        <div className="space-y-6 lg:col-span-1 w-full block box-border">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Settings className="w-4 h-4" /> Configuração Operacional
              </h2>
              <button onClick={resetarParametrosColadeira} className="text-slate-500 hover:text-slate-300">
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={revAlmoco} onChange={(e) => setRevAlmoco(e.target.checked)} className="rounded border-slate-800 text-blue-500 w-4 h-4 flex-shrink-0" />
                  <span className="text-xs font-bold text-slate-300">Revezamento de Almoço (+1h)</span>
                </label>
                {revAlmoco && <RenderSeletorDias recurso="almoco" estadoDias={diasAlmoco} />}
              </div>

              <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={horaExtraDia} onChange={(e) => setHoraExtraDia(e.target.checked)} className="rounded border-slate-800 text-blue-500 w-4 h-4 flex-shrink-0" />
                  <span className="text-xs font-bold text-slate-300">Hora Extra Diurna (+2h)</span>
                </label>
                {horaExtraDia && <RenderSeletorDias recurso="hedia" estadoDias={diasHEDia} />}
              </div>

              <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={noturno} onChange={(e) => setNoturno(e.target.checked)} className="rounded border-slate-800 text-blue-500 w-4 h-4 flex-shrink-0" />
                  <span className="text-xs font-bold text-slate-300">Turno Noturno Padrão (+8h)</span>
                </label>
                {noturno && <RenderSeletorDias recurso="noturno" estadoDias={diasNoturno} />}
              </div>

              <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={horaExtraNoite} onChange={(e) => setHoraExtraNoite(e.target.checked)} className="rounded border-slate-800 text-blue-500 w-4 h-4 flex-shrink-0" disabled={!noturno} />
                  <span className={`text-xs font-bold ${noturno ? 'text-slate-300' : 'text-slate-600'}`}>Hora Extra Noturna (+2h)</span>
                </label>
                {horaExtraNoite && noturno && <RenderSeletorDias recurso="henoite" estadoDias={diasHENoite} />}
              </div>

              <label className="flex items-center gap-3 p-3 bg-blue-950/10 border border-blue-900/30 rounded-lg cursor-pointer hover:bg-blue-950/20 transition-colors">
                <input type="checkbox" checked={sabado5h} onChange={(e) => setSabado5h(e.target.checked)} className="rounded border-slate-800 text-blue-500 w-4 h-4 flex-shrink-0" />
                <span className="text-xs font-bold text-amber-400">Sábado Letivo Otimizado (5 Horas)</span>
              </label>
            </div>
          </div>
        </div>

        {/* COLUNA DE EXIBIÇÃO DE RESULTADOS DO PCP */}
        <div className="lg:col-span-2 space-y-6 w-full block box-border">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            <div className="bg-slate-900 border border-slate-800 p-4 md:p-6 rounded-xl border-l-4 border-l-emerald-500 min-w-0">
              <span className="text-xs text-slate-400 block mb-1 uppercase font-semibold tracking-wider">Tempo Estimado na Coladeira</span>
              <span className="text-2xl md:text-3xl font-black text-emerald-400 block break-words">{textoPrazoFinal}</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 md:p-6 rounded-xl border-l-4 border-l-blue-500 min-w-0">
              <span className="text-xs text-slate-400 block mb-1 uppercase font-semibold tracking-wider">Capacidade Semanal do Setor</span>
              <span className="text-2xl md:text-3xl font-black text-blue-400 block truncate">{capacidadeSemanalMetros.toFixed(0)} m</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-4 w-full block box-border">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-500" /> Detalhamento de Carga do Lote
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800/80 text-center">
              <div className="min-w-0">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5 truncate">Metragem Fila</div>
                <div className="text-sm md:text-base font-extrabold text-blue-400 truncate">{metrosEmFila.toFixed(0)} m</div>
              </div>
              <div className="min-w-0">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5 truncate">Ritmo da Linha</div>
                <div className="text-sm md:text-base font-extrabold text-slate-200 truncate">{ritmoHoraCalculado.toFixed(0)} m/h</div>
              </div>
              <div className="min-w-0">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5 truncate">Tempo Exigido</div>
                <div className="text-sm md:text-base font-extrabold text-amber-500 truncate">{horasNecessariasTotal.toFixed(1)} h</div>
              </div>
              <div className="min-w-0">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5 truncate">Turno Ativo/Dia</div>
                <div className="text-sm md:text-base font-extrabold text-slate-200 truncate">{horasTrabalhadasDiaNormal}h</div>
              </div>
            </div>

            <div className="bg-blue-950/20 border border-blue-900/40 rounded-lg p-3 text-xs text-slate-400 flex items-start gap-2.5">
              <HelpCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-bold text-slate-200">Alocação Dinâmica:</span> Agora a engine respeita se a produção está operando apenas com uma das coladeiras ou com as duas rodando juntas em paralelo. O prazo de colagem reflete perfeitamente a sua capacidade real de chão de fábrica.
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}