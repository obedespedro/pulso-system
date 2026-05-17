'use client';

import React, { useState, useEffect } from 'react';
import { 
  Cpu, FileSpreadsheet, Settings, RefreshCw, BarChart3, HelpCircle, FileText, Keyboard, Box
} from 'lucide-react';

// Tipo para controlar quais dias da semana estão ativos em cada recurso
type DiasAtivos = { seg: boolean; ter: boolean; qua: boolean; qui: boolean; sex: boolean; };
type ItemPedido = { id: string; produtoId: string; nomeExibicao: string; corMdf: string; quantidade: number; };
type PedidoFabrica = {
  id: string; numeroPedido: string; cliente: string; prazoCarregamento: string; itens: ItemPedido[];
};

export default function EmbalagemPage() {
  const [modoEntrada, setModoEntrada] = useState<'importar' | 'manual'>('importar');
  const [listaPedidos, setListaPedidos] = useState<PedidoFabrica[]>([]);
  const [pedidoSelecionadoId, setPedidoSelecionadoId] = useState<string>('');
  
  // Entrada para o modo manual baseado puramente em Caixas/Volumes
  const [volumesManuais, setVolumesManuais] = useState<number>(150); 

  // Parâmetros de ritmo de trabalho medidos estritamente em Volumes (Caixas) por Hora
  const [capHoraArmario, setCapHoraArmario] = useState<number>(70); // 70 volumes/hora
  const [capHoraGaveteiro, setCapHoraGaveteiro] = useState<number>(50); // 50 volumes/hora
  const [capHoraMesa, setCapHoraMesa] = useState<number>(40); // 40 volumes/hora
  const [horasTurnoBase, setHorasTurnoBase] = useState<number>(9);

  // Estados dos Turnos Extras
  const [revAlmoco, setRevAlmoco] = useState<boolean>(false);
  const [horaExtraDia, setHoraExtraDia] = useState<boolean>(false);
  const [noturno, setNoturno] = useState<boolean>(false);
  const [horaExtraNoite, setHoraExtraNoite] = useState<boolean>(false);
  const [sabado5h, setSabado5h] = useState<boolean>(false);

  const [diasAlmoco, setDiasAlmoco] = useState<DiasAtivos>({ seg: true, ter: true, qua: true, qui: true, sex: true });
  const [diasHEDia, setDiasHEDia] = useState<DiasAtivos>({ seg: true, ter: true, qua: true, qui: true, sex: true });
  const [diasNoturno, setDiasNoturno] = useState<DiasAtivos>({ seg: true, ter: true, qua: true, qui: true, sex: true });
  const [diasHENoite, setDiasHENoite] = useState<DiasAtivos>({ seg: true, ter: true, qua: true, qui: true, sex: true });

  // Estados finais do Lote
  const [totalVolumesFila, setTotalVolumesFila] = useState<number>(0);
  const [horasNecessariasTotal, setHorasNecessariasTotal] = useState<number>(0);
  const [textoPrazoEmbalagem, setTextoPrazoEmbalagem] = useState<string>('0 Horas');
  const [horasTrabalhadasDiaNormal, setHorasTrabalhadasDiaNormal] = useState<number>(9);
  const [volumesEmbaladosSemana, setVolumesEmbaladosSemana] = useState<number>(0);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const pedsalvos = localStorage.getItem('pulso_pedidos_fabrica');
      if (pedsalvos) {
        const dados = JSON.parse(pedsalvos);
        setListaPedidos(dados);
        if (dados.length > 0) setPedidoSelecionadoId(dados[0].id);
      }
    }
  }, []);

  // Motor de cálculo baseado na velocidade de processamento de caixas/volumes por hora
  useEffect(() => {
    let horasExigidas = 0;
    let totalCaixasLote = 0;

    if (modoEntrada === 'importar') {
      const pedido = listaPedidos.find(p => p.id === pedidoSelecionadoId);
      const prodsalvos = localStorage.getItem('pulso_produtos_linha');
      
      if (pedido && prodsalvos) {
        const produtosBanco = JSON.parse(prodsalvos);
        pedido.itens.forEach((item) => {
          const receita = produtosBanco.find((p: any) => p.id === item.produtoId);
          
          // Explode as caixas da engenharia multiplicando pela quantidade vendida
          const caixasCadastradas = receita?.volumes?.length || 1;
          const totalCaixasDesteItem = caixasCadastradas * item.quantidade;
          totalCaixasLote += totalCaixasDesteItem;

          const cat = item.nomeExibicao.toUpperCase();
          if (cat.includes('ARMÁRIO') || cat.includes('ARMARIO')) {
            horasExigidas += totalCaixasDesteItem / (capHoraArmario > 0 ? capHoraArmario : 70);
          } else if (cat.includes('GAVETEIRO')) {
            horasExigidas += totalCaixasDesteItem / (capHoraGaveteiro > 0 ? capHoraGaveteiro : 50);
          } else {
            horasExigidas += totalCaixasDesteItem / (capHoraMesa > 0 ? capHoraMesa : 40);
          }
        });
      }
    } else {
      totalCaixasLote = Number(volumesManuais) || 0;
      horasExigidas = totalCaixasLote / (capHoraArmario > 0 ? capHoraArmario : 70);
    }

    setTotalVolumesFila(totalCaixasLote);
    setHorasNecessariasTotal(horasExigidas);

    let baseDia = Number(horasTurnoBase);
    if (horaExtraDia) baseDia += 2.0;
    if (noturno) { baseDia += 8.0; if (horaExtraNoite) baseDia += 2.0; }
    setHorasTrabalhadasDiaNormal(baseDia);

    // Simulação do teto semanal de processamento de caixas
    const mapDias: (keyof DiasAtivos)[] = ['seg', 'ter', 'qua', 'qui', 'sex'];
    let horasDisponiveisNaSemana = 0;

    for (let i = 0; i < 5; i++) {
      const dNome = mapDias[i];
      let hHoje = Number(horasTurnoBase);
      if (horaExtraDia && diasHEDia[dNome]) hHoje += 2.0;
      if (revAlmoco && diasAlmoco[dNome]) hHoje += 1.0;
      if (noturno && diasNoturno[dNome]) { hHoje += 8.0; if (horaExtraNoite && diasHENoite[dNome]) hHoje += 2.0; }
      horasDisponiveisNaSemana += hHoje;
    }
    if (sabado5h) horasDisponiveisNaSemana += 5.0;
    setVolumesEmbaladosSemana(horasDisponiveisNaSemana * capHoraArmario);

    // Algoritmo de passagem de dias
    if (horasExigidas > 0) {
      let rest = horasExigidas;
      let dias = 0;

      while (rest > 0) {
        dias++;
        if (dias % 6 === 0) {
          if (sabado5h) {
            if (rest <= 5.0) { rest = 0; break; } else rest -= 5.0;
          } else continue;
        } else {
          const dNome = mapDias[(dias % 6) - 1];
          let hHoje = Number(horasTurnoBase);
          if (horaExtraDia && diasHEDia[dNome]) hHoje += 2.0;
          if (revAlmoco && diasAlmoco[dNome]) hHoje += 1.0;
          if (noturno && diasNoturno[dNome]) { hHoje += 8.0; if (horaExtraNoite && diasHENoite[dNome]) hHoje += 2.0; }

          if (rest <= hHoje) { rest = 0; break; } else rest -= hHoje;
        }
        if (dias > 150) break;
      }
      setTextoPrazoEmbalagem(dias < 1 ? `${horasExigidas.toFixed(1)} Horas Úteis` : `${(dias / 1.1).toFixed(1)} Dias Corridos`);
    } else {
      setTextoPrazoEmbalagem('0 Horas');
    }

  }, [modoEntrada, pedidoSelecionadoId, listaPedidos, volumesManuais, capHoraArmario, capHoraGaveteiro, capHoraMesa, horasTurnoBase, revAlmoco, horaExtraDia, diasHEDia, noturno, diasNoturno, horaExtraNoite, diasHENoite, sabado5h]);

  const alternarDia = (recurso: string, dia: keyof DiasAtivos) => {
    if (recurso === 'almoco') setDiasAlmoco(prev => ({ ...prev, [dia]: !prev[dia] }));
    if (recurso === 'hedia') setDiasHEDia(prev => ({ ...prev, [dia]: !prev[dia] }));
    if (recurso === 'noturno') setDiasNoturno(prev => ({ ...prev, [dia]: !prev[dia] }));
    if (recurso === 'henoite') setDiasHENoite(prev => ({ ...prev, [dia]: !prev[dia] }));
  };

  const RenderBotoesDias = ({ recurso, estadoDias }: { recurso: string, estadoDias: DiasAtivos }) => {
    const mapDiasLabel: { key: keyof DiasAtivos; label: string }[] = [
      { key: 'seg', label: 'Seg' }, { key: 'ter', label: 'Ter' },
      { key: 'qua', label: 'Qua' }, { key: 'qui', label: 'Qui' },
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
              estadoDias[d.key] ? 'bg-blue-600 text-white border border-blue-500' : 'bg-slate-950 text-slate-500 border border-slate-800'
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
            <Box className="w-4 h-4" /> PULSO • EXPEDIÇÃO E EMBALAGEM
          </div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight mt-1">Bancada por Lotes de Volumes (Caixas)</h1>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded text-xs text-slate-400 w-full sm:w-auto overflow-hidden">
          <FileSpreadsheet className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          <span className="truncate">Unidade: <span className="text-emerald-400 font-bold">Volumes por Hora</span></span>
        </div>
      </header>

      {/* ABAS */}
      <div className="grid grid-cols-2 gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800 mb-6 max-w-xl">
        <button type="button" onClick={() => setModoEntrada('importar')} className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold uppercase transition-all ${modoEntrada === 'importar' ? 'bg-blue-600 text-white border border-blue-500 shadow' : 'text-slate-400'}`}><FileText className="w-4 h-4" /> Importar dos Pedidos</button>
        <button type="button" onClick={() => setModoEntrada('manual')} className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold uppercase transition-all ${modoEntrada === 'manual' ? 'bg-blue-600 text-white border border-blue-500 shadow' : 'text-slate-400'}`}><Keyboard className="w-4 h-4" /> Inserir Manualmente</button>
      </div>

      {/* PAINEL DE ENTRADA */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl mb-6">
        {modoEntrada === 'importar' ? (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Selecione o Lote do Pedido para Embalagem:</label>
            {listaPedidos.length === 0 ? (
              <span className="text-xs font-medium text-amber-500 block p-1">Nenhum pedido ativo cadastrado no sistema.</span>
            ) : (
              <select value={pedidoSelecionadoId} onChange={(e) => setPedidoSelecionadoId(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none">
                {listaPedidos.map(p => <option key={p.id} value={p.id}>Pedido Nº {p.numeroPedido} — Cliente: {p.cliente}</option>)}
              </select>
            )}
          </div>
        ) : (
          <div className="max-w-xs">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Digite o Total de Volumes (Caixas):</label>
            <input type="number" min="1" value={volumesManuais} onChange={(e) => setVolumesManuais(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 font-mono font-black text-blue-400 text-sm focus:outline-none" />
          </div>
        )}
      </div>

      {/* PARÂMETROS OPERACIONAIS REAIS EM VOLUMES/HORA */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Ritmo Armários (Volumes/h):</label>
          <input type="number" value={capHoraArmario || ''} onChange={(e) => setCapHoraArmario(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm font-mono font-black text-blue-400 focus:outline-none" />
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Ritmo Gaveteiros (Volumes/h):</label>
          <input type="number" value={capHoraGaveteiro || ''} onChange={(e) => setCapHoraGaveteiro(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm font-mono font-black text-slate-200 focus:outline-none" />
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Ritmo Mesas/Plat (Volumes/h):</label>
          <input type="number" value={capHoraMesa || ''} onChange={(e) => setCapHoraMesa(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm font-mono font-black text-slate-200 focus:outline-none" />
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col justify-between border-l-4 border-l-amber-500">
          <span className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider">Jornada do Turno Base</span>
          <div className="text-sm font-bold text-slate-300">
            Horas Úteis: <input type="number" step="0.1" value={horasTurnoBase || ''} onChange={(e) => setHorasTurnoBase(Number(e.target.value))} className="bg-slate-950 border border-slate-800 rounded text-center px-1 py-0.5 font-mono text-amber-400 font-black w-14 inline-block focus:outline-none" />h
          </div>
        </div>
      </div>

      {/* SIMULAÇÃO DE TURNOS E RESULTADOS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full block box-border">
        <div className="space-y-6 lg:col-span-1 w-full block box-border">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-4">
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <Settings className="w-4 h-4" /> Simulação de Calendário
            </h2>
            <div className="space-y-4">
              <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" checked={revAlmoco} onChange={(e) => setRevAlmoco(e.target.checked)} className="rounded border-slate-800 text-blue-500 w-4 h-4 flex-shrink-0" /><span className="text-xs font-bold text-slate-300">Revezamento Almoço (+1h)</span></label>
                {revAlmoco && <RenderBotoesDias recurso="almoco" estadoDias={diasAlmoco} />}
              </div>
              <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" checked={horaExtraDia} onChange={(e) => setHoraExtraDia(e.target.checked)} className="rounded border-slate-800 text-blue-500 w-4 h-4 flex-shrink-0" /><span className="text-xs font-bold text-slate-300">Hora Extra Diurna (+2h)</span></label>
                {horaExtraDia && <RenderBotoesDias recurso="hedia" estadoDias={diasHEDia} />}
              </div>
              <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" checked={noturno} onChange={(e) => setNoturno(e.target.checked)} className="rounded border-slate-800 text-blue-500 w-4 h-4 flex-shrink-0" /><span className="text-xs font-bold text-slate-300">Turno Noturno (+8h)</span></label>
                {noturno && <RenderBotoesDias recurso="noturno" estadoDias={diasNoturno} />}
              </div>
              <div className="p-3 bg-slate-950/40 rounded-lg border border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" checked={horaExtraNoite} onChange={(e) => setHoraExtraNoite(e.target.checked)} className="rounded border-slate-800 text-blue-500 w-4 h-4 flex-shrink-0" disabled={!noturno} /><span className={`text-xs font-bold ${noturno ? 'text-slate-300' : 'text-slate-600'}`}>Hora Extra Noturna (+2h)</span></label>
                {horaExtraNoite && noturno && <RenderBotoesDias recurso="henoite" estadoDias={diasHENoite} />}
              </div>
              <label className="flex items-center gap-3 p-3 bg-blue-950/10 border border-blue-900/30 rounded-lg cursor-pointer hover:bg-blue-950/20 transition-colors"><input type="checkbox" checked={sabado5h} onChange={(e) => setSabado5h(e.target.checked)} className="rounded border-slate-800 text-blue-500 w-4 h-4 flex-shrink-0" /><span className="text-xs font-bold text-amber-400">Sábado Letivo (+5h)</span></label>
            </div>
          </div>
        </div>

        {/* COLUNA MONITOR */}
        <div className="lg:col-span-2 space-y-6 w-full block box-border">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            <div className="bg-slate-900 border border-slate-800 p-4 md:p-6 rounded-xl border-l-4 border-l-emerald-500">
              <span className="text-xs text-slate-400 block mb-1 uppercase font-semibold">Prazo Final de Embalagem</span>
              <span className="text-2xl md:text-3xl font-black text-emerald-400 block font-mono">{textoPrazoEmbalagem}</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 md:p-6 rounded-xl border-l-4 border-l-blue-500">
              <span className="text-xs text-slate-400 block mb-1 uppercase font-semibold">Meta Semanal de Caixas</span>
              <span className="text-2xl md:text-3xl font-black text-blue-400 block truncate font-mono">{volumesEmbaladosSemana.toFixed(0)} vol</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-4 w-full block box-border">
            <h3 className="text-xs font-bold uppercase text-slate-400 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-blue-500" /> Diagnóstico de Rendimento de Volumes</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-950 p-4 rounded-xl text-center">
              <div>
                <div className="text-[10px] text-slate-500 uppercase font-bold mb-0.5">Caixas na Fila</div>
                <div className="text-sm md:text-base font-extrabold text-blue-400 font-mono">{totalVolumesFila} caixas</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 uppercase font-bold mb-0.5">Tempo de Posto</div>
                <div className="text-sm md:text-base font-extrabold text-amber-500 font-mono">{horasNecessariasTotal.toFixed(1)} h</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 uppercase font-bold mb-0.5">Jornada Ativa/Dia</div>
                <div className="text-sm md:text-base font-extrabold text-slate-200 font-mono">{horasTrabalhadasDiaNormal}h</div>
              </div>
            </div>
            <div className="bg-blue-950/20 border border-blue-900/40 rounded-lg p-3 text-xs text-slate-400 flex items-start gap-2.5">
              <HelpCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-bold text-slate-200">Mapeamento Unitário Concluído:</span> O PCP agora mede o avanço da esteira diretamente em **caixas processadas por hora**, de acordo com as especificidades mecânicas do produto. O gargalo se ajusta milimetricamente ao volume real de expedição.
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}