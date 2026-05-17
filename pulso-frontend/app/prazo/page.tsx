'use client';

import React, { useState, useEffect } from 'react';
import { 
  Clock, ArrowRight, BarChart3, AlertCircle, ShieldCheck
} from 'lucide-react';

// --- TIPAGENS ---
type ItemPedido = { id: string; produtoId: string; nomeExibicao: string; corMdf: string; quantidade: number; };
type PedidoFabrica = {
  id: string; numeroPedido: string; cliente: string; prazoCarregamento: string;
  itens: ItemPedido[]; totalChapasComPerda: number; totalMetrosFilete: number;
};

export default function PrazoPage() {
  const [listaPedidos, setListaPedidos] = useState<PedidoFabrica[]>([]);
  const [pedidoSelecionadoId, setPedidoSelecionadoId] = useState<string>('');
  const [pedidoAlvo, setPedidoAlvo] = useState<PedidoFabrica | null>(null);
  const [prazoLinhaFinal, setPrazoLinhaFinal] = useState<string>('0.0 Dias Corridos');

  // Valores processados e exibidos na tela
  const [dadosCorte, setDadosCorte] = useState({ total: 0, ritmo: 0, dias: '0.0 Dias' });
  const [dadosColadeira, setDadosColadeira] = useState({ total: 0, ritmo: 0, dias: '0.0 Dias' });
  const [dadosFuracao, setDadosFuracao] = useState({ total: 0, ritmo: 0, dias: '0.0 Dias' });
  const [dadosEmbalagem, setDadosEmbalagem] = useState({ total: 0, ritmo: 0, dias: '0.0 Dias' });

  // Carrega a lista de pedidos do localStorage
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

  useEffect(() => {
    if (!pedidoSelecionadoId || listaPedidos.length === 0) return;

    const pedido = listaPedidos.find(p => p.id === pedidoSelecionadoId) || null;
    setPedidoAlvo(pedido);
    if (!pedido) return;

    // 1. EXPLOSÃO DAS PEÇAS E VOLUMES DA ENGENHARIA (IGUAL AS TELAS DOS SETORES)
    let totalPecasParaFurar = 0;
    let totalVolumesCaixasPedido = 0;

    const prodsalvos = localStorage.getItem('pulso_produtos_linha');
    if (prodsalvos) {
      const produtosBanco = JSON.parse(prodsalvos);
      pedido.itens.forEach((item) => {
        const receita = produtosBanco.find((p: any) => p.id === item.produtoId);
        if (receita) {
          const nCaixas = receita.volumes?.length || 1;
          totalVolumesCaixasPedido += (nCaixas * item.quantidade);

          receita.pecas.forEach((p: any) => {
            const qtdTotalPecaLote = p.quantidade * item.quantidade;
            if (p.passaFuracao !== false) {
              totalPecasParaFurar += qtdTotalPecaLote;
            }
          });
        }
      });
    }

    // Fallbacks de segurança caso a engenharia do produto não tenha sido detalhada ainda
    if (totalPecasParaFurar === 0 && pedido.totalChapasComPerda > 0) {
      totalPecasParaFurar = Math.round(pedido.totalChapasComPerda * 22);
    }
    if (totalVolumesCaixasPedido === 0 && pedido.totalChapasComPerda > 0) {
      totalVolumesCaixasPedido = Math.round(pedido.totalChapasComPerda * 2.5);
    }

    // 2. BUSCA OPERACIONAL DOS RITMOS E CAPACIDADES CONFIGURADAS NAS TELAS
    const lerNum = (chave: string, padrao: number) => Number(localStorage.getItem(chave)) || padrao;

    // Corte
    const corteChHora = lerNum('pulso_corte_chapasPorHora', 6);
    const horasTurnoCorte = lerNum('pulso_corte_horasTurnoBase', 9);

    // Coladeira
    const colaConfig = localStorage.getItem('pulso_cola_maquinaConfig') || 'TOTAL';
    const capColaA = lerNum('pulso_capHoraMaqA', 225.19);
    const capColaB = lerNum('pulso_capHoraMaqB', 180.00);
    const colaMHora = colaConfig === 'MAQ_A' ? capColaA : colaConfig === 'MAQ_B' ? capColaB : (capColaA + capColaB);
    const horasTurnoCola = lerNum('pulso_horasTurnoBase', 9);

    // Furação
    const furConfig = localStorage.getItem('pulso_furacao_maquinaConfig') || 'FUR_A';
    const capFurA = lerNum('pulso_furacao_capHoraFurA', 85);
    const capFurB = lerNum('pulso_furacao_capHoraFurB', 60);
    const furPHora = furConfig === 'FUR_A' ? capFurA : furConfig === 'FUR_B' ? capFurB : (capFurA + capFurB);
    const horasTurnoFur = lerNum('pulso_furacao_horasTurnoBase', 9);

    // Embalagem
    const embVolHora = lerNum('pulso_emb_capArmario', 70);
    const horasTurnoEmb = lerNum('pulso_emb_horasTurnoBase', 9);

    // 3. CÁLCULO DIRETO DE DIAS ÚTEIS (Horas de trabalho necessárias / Horas disponíveis por turno do setor)
    const calculoDiasCorte = corteChHora > 0 ? (pedido.totalChapasComPerda / corteChHora) / horasTurnoCorte : 0;
    const calculoDiasCola = colaMHora > 0 ? (pedido.totalMetrosFilete / colaMHora) / horasTurnoCola : 0;
    const calculoDiasFur = furPHora > 0 ? (totalPecasParaFurar / furPHora) / horasTurnoFur : 0;
    const calculoDiasEmb = embVolHora > 0 ? (totalVolumesCaixasPedido / embVolHora) / horasTurnoEmb : 0;

    // Atualiza o estado visual de cada setor
    setDadosCorte({ total: pedido.totalChapasComPerda, ritmo: corteChHora, dias: `${calculoDiasCorte.toFixed(1)} Dias` });
    setDadosColadeira({ total: pedido.totalMetrosFilete, ritmo: colaMHora, dias: `${calculoDiasCola.toFixed(1)} Dias` });
    setDadosFuracao({ total: totalPecasParaFurar, ritmo: furPHora, dias: `${calculoDiasFur.toFixed(1)} Dias` });
    setDadosEmbalagem({ total: totalVolumesCaixasPedido, ritmo: embVolHora, dias: `${calculoDiasEmb.toFixed(1)} Dias` });

    // 4. MAIOR GARGALO + 20% DE MARGEM DE SEGURANÇA
    const maiorPrazoDiasLiquido = Math.max(calculoDiasCorte, calculoDiasCola, calculoDiasFur, calculoDiasEmb);
    
    if (maiorPrazoDiasLiquido === 0) {
      setPrazoLinhaFinal('0.0 Dias Corridos');
    } else {
      // Aplica os 20% extras solicitados por segurança (multiplica por 1.2)
      const prazoComSeguranca = maiorPrazoDiasLiquido * 1.2;
      setPrazoLinhaFinal(`${prazoComSeguranca.toFixed(1)} Dias Corridos`);
    }

  }, [pedidoSelecionadoId, listaPedidos]);

  return (
    <div className="w-full bg-slate-950 text-slate-50 p-4 md:p-6 font-sans block box-border overflow-x-hidden">
      <header className="mb-6 border-b border-slate-900 pb-4">
        <div className="text-blue-500 font-bold text-xs tracking-widest uppercase">PULSO • CENTRAL DE PRAZOS</div>
        <h1 className="text-xl md:text-2xl font-extrabold mt-1">Lead Time Geral de Pedidos</h1>
      </header>

      {/* SELETOR */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl mb-6">
        <label className="block text-xs font-bold uppercase text-slate-400 mb-2">Selecione o Lote do Lançamento:</label>
        <select value={pedidoSelecionadoId} onChange={(e) => setPedidoSelecionadoId(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none">
          {listaPedidos.map(p => <option key={p.id} value={p.id}>Pedido Nº {p.numeroPedido} — {p.cliente}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          
          {/* PRAZO MASTER COM 20% BUFFER */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl border-l-4 border-l-emerald-500">
            <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider block mb-1">
              Prazo Comercial (Com 20% de Margem de Segurança)
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-emerald-400 font-mono">{prazoLinhaFinal}</h2>
            <p className="text-[11px] text-slate-500 mt-3 leading-relaxed">
              O motor analisa o maior tempo operacional ativo entre as máquinas e adiciona automaticamente **20% de folga logística**. Use esta estimativa para gerir prazos com transportadoras e clientes.
            </p>
          </div>

          {/* LISTAGEM DOS POSTOS BASEADOS NOS DADOS DIRETOS DE CONFIGURAÇÃO */}
          <div className="bg-slate-900 border border-slate-800 p-4 md:p-6 rounded-xl space-y-3">
            <h3 className="text-xs font-bold uppercase text-slate-300">Prazos de Fábrica Líquidos (Por Posto)</h3>
            
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200">1. Corte (Seccionadora)</span>
              <div className="text-right font-mono">
                <span className="text-slate-500 text-[11px] mr-4">{dadosCorte.total.toFixed(1)} ch | {dadosCorte.ritmo} ch/h</span>
                <span className="text-amber-400 font-bold bg-amber-950/40 px-2 py-0.5 rounded border border-amber-900/40">{dadosCorte.dias}</span>
              </div>
            </div>
            
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200">2. Borda (Coladeira)</span>
              <div className="text-right font-mono">
                <span className="text-slate-500 text-[11px] mr-4">{dadosColadeira.total.toFixed(0)} m | {dadosColadeira.ritmo.toFixed(0)} m/h</span>
                <span className="text-amber-400 font-bold bg-amber-950/40 px-2 py-0.5 rounded border border-amber-900/40">{dadosColadeira.dias}</span>
              </div>
            </div>
            
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200">3. Furação (CNC)</span>
              <div className="text-right font-mono">
                <span className="text-slate-500 text-[11px] mr-4">{dadosFuracao.total} pçs | {dadosFuracao.ritmo} p/h</span>
                <span className="text-amber-400 font-bold bg-amber-950/40 px-2 py-0.5 rounded border border-amber-900/40">{dadosFuracao.dias}</span>
              </div>
            </div>
            
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200">4. Bancada (Embalagem de Caixas)</span>
              <div className="text-right font-mono">
                <span className="text-slate-500 text-[11px] mr-4">{dadosEmbalagem.total} vols | {dadosEmbalagem.ritmo} vol/h</span>
                <span className="text-amber-400 font-bold bg-amber-950/40 px-2 py-0.5 rounded border border-amber-900/40">{dadosEmbalagem.dias}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 p-4 rounded-xl text-xs space-y-3">
          <h3 className="font-bold text-slate-300 uppercase tracking-wider">Lógica Aplicada</h3>
          <p className="text-slate-400 leading-relaxed">
            Esta versão lê diretamente os volumes de carga e velocidades operacionais salvas em cache, eliminando dependências cruzadas entre arquivos. O resultado superior exibe o maior prazo da linha de produção acrescido do multiplicador de segurança.
          </p>
        </div>
      </div>
    </div>
  );
}