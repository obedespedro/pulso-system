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

type PecaMovel = {
  id: string;
  nome: string;
  comprimento: number;
  largura: number;
  espessura: number;
  quantidade: number;
};

type ProdutoLinha = {
  id: string;
  categoria: string;
  linha: string;
  nomeExibicao: string;
  pecas: PecaMovel[];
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

export default function FuracaoPage() {
  // Função auxiliar segura para ler dados síncronos do localStorage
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
  const [produtosBanco, setProdutosBanco] = useState<ProdutoLinha[]>([]);
  const [pedidoSelecionadoId, setPedidoSelecionadoId] = useState<string>('');
  const [pecasManuais, setPecasManuais] = useState<number>(350);

  // 1. Estados dos Inputs da Simulação (2 Maquinas de Furação)
  const [maquinaConfig, setMaquinaConfig] = useState<string>(() => obterDadoInicialString('pulso_furacao_maquinaConfig', 'FUR_A'));
  const [capHoraFurA, setCapHoraFurA] = useState<number>(() => obterDadoInicialNum('pulso_furacao_capHoraFurA', 85));
  const [capHoraFurB, setCapHoraFurB] = useState<number>(() => obterDadoInicialNum('pulso_furacao_capHoraFurB', 60));
  const [horasTurnoBase, setHorasTurnoBase] = useState<number>(() => obterDadoInicialNum('pulso_furacao_horasTurnoBase', 9));

  // Checkboxes Principais de Ativação dos Recursos
  const [revAlmoco, setRevAlmoco] = useState<boolean>(() => obterDadoInicialBool('pulso_furacao_revAlmoco', false));
  const [horaExtraDia, setHoraExtraDia] = useState<boolean>(() => obterDadoInicialBool('pulso_furacao_horaExtraDia', false));
  const [noturno, setNoturno] = useState<boolean>(() => obterDadoInicialBool('pulso_furacao_noturno', false));
  const [horaExtraNoite, setHoraExtraNoite] = useState<boolean>(() => obterDadoInicialBool('pulso_furacao_horaExtraNoite', false));
  const [sabado5h, setSabado5h] = useState<boolean>(() => obterDadoInicialBool('pulso_furacao_sabado5h', false));

  // Estados dos Dias Escolhidos para cada Recurso
  const [diasAlmoco, setDiasAlmoco] = useState<DiasAtivos>(() => obterDadoInicialDias('pulso_furacao_diasAlmoco'));
  const [diasHEDia, setDiasHEDia] = useState<DiasAtivos>(() => obterDadoInicialDias('pulso_furacao_diasHEDia'));
  const [diasNoturno, setDiasNoturno] = useState<DiasAtivos>(() => obterDadoInicialDias('pulso_furacao_diasNoturno'));
  const [diasHENoite, setDiasHENoite] = useState<DiasAtivos>(() => obterDadoInicialDias('pulso_furacao_diasHENoite'));

  // 2. Estados dos Resultados Calculados e Carga Pendente
  const [pecasNecessariasTotal, setPecasNecessariasTotal] = useState<number>(0);
  const [pecasSemanaisMax, setPecasSemanaisMax] = useState<number>(0);
  const [textoPrazoFuracao, setTextoPrazoFuracao] = useState<string>('0 Horas');
  const [horasTrabalhadasDiaNormal, setHorasTrabalhadasDiaNormal] = useState<number>(9);
  const [pecasDiaNormal, setPecasDiaNormal] = useState<number>(0);
  const [ritmoHoraCalculado, setRitmoHoraCalculado] = useState<number>(85);

  // --- CARREGAR BANCO DE DADOS LOCAL ---
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const prodsalvos = localStorage.getItem('pulso_produtos_linha');
      if (prodsalvos) setProdutosBanco(JSON.parse(prodsalvos));

      const pedsalvos = localStorage.getItem('pulso_pedidos_fabrica');
      if (pedsalvos) {
        const dadosPeds = JSON.parse(pedsalvos);
        setListaPedidos(dadosPeds);
        if (dadosPeds.length > 0) setPedidoSelecionadoId(dadosPeds[0].id);
      }
    }
  }, []);

  // --- GRAVAÇÃO AUTOMÁTICA EM TEMPO REAL ---
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('pulso_furacao_maquinaConfig', maquinaConfig);
      localStorage.setItem('pulso_furacao_capHoraFurA', String(capHoraFurA));
      localStorage.setItem('pulso_furacao_capHoraFurB', String(capHoraFurB));
      localStorage.setItem('pulso_furacao_horasTurnoBase', String(horasTurnoBase));
      localStorage.setItem('pulso_furacao_revAlmoco', String(revAlmoco));
      localStorage.setItem('pulso_furacao_horaExtraDia', String(horaExtraDia));
      localStorage.setItem('pulso_furacao_noturno', String(noturno));
      localStorage.setItem('pulso_furacao_horaExtraNoite', String(horaExtraNoite));
      localStorage.setItem('pulso_furacao_sabado5h', String(sabado5h));

      localStorage.setItem('pulso_furacao_diasAlmoco', JSON.stringify(diasAlmoco));
      localStorage.setItem('pulso_furacao_diasHEDia', JSON.stringify(diasHEDia));
      localStorage.setItem('pulso_furacao_diasNoturno', JSON.stringify(diasNoturno));
      localStorage.setItem('pulso_furacao_diasHENoite', JSON.stringify(diasHENoite));
    }
  }, [maquinaConfig, capHoraFurA, capHoraFurB, horasTurnoBase, revAlmoco, horaExtraDia, noturno, horaExtraNoite, sabado5h, diasAlmoco, diasHEDia, diasNoturno, diasHENoite]);

  // 3. Motor de Cálculo Integrado com Simulação de Calendário PCP para Furação
  useEffect(() => {
    // A) Define a capacidade por hora com base no maquinário ativo
    let pecasPorHora = Number(capHoraFurA);
    if (maquinaConfig === 'FUR_B') {
      pecasPorHora = Number(capHoraFurB);
    } else if (maquinaConfig === 'TOTAL') {
      pecasPorHora = Number(capHoraFurA) + Number(capHoraFurB);
    }
    setRitmoHoraCalculado(pecasPorHora);

    // B) Calcula a explosão total de peças se o modo for Importar
    let totalPecasAlvo = 0;
    if (modoEntrada === 'importar') {
      const pedidoEncontrado = listaPedidos.find(p => p.id === pedidoSelecionadoId);
      if (pedidoEncontrado) {
        // Corre por dentro dos itens do pedido, busca a receita do produto e soma o total de peças cortadas
        pedidoEncontrado.itens.forEach((item) => {
          const receitaMovel = produtosBanco.find(p => p.id === item.produtoId);
          if (receitaMovel) {
            const pecasNoMovel = receitaMovel.pecas.reduce((acc, p) => acc + (p.quantidade || 0), 0);
            totalPecasAlvo += (pecasNoMovel * item.quantidade);
          }
        });
      }
    } else {
      totalPecasAlvo = Number(pecasManuais) || 0;
    }
    setPecasNecessariasTotal(totalPecasAlvo);

    // C) Determina a jornada horária padrão
    let horasDiaNormal = Number(horasTurnoBase);
    if (horaExtraDia) horasDiaNormal += 2.0;
    if (noturno) {
      horasDiaNormal += 8.0;
      if (horaExtraNoite) horasDiaNormal += 2.0;
    }
    setHorasTrabalhadasDiaNormal(horasDiaNormal);

    const capPecasDiariaMedia = horasDiaNormal * pecasPorHora;
    setPecasDiaNormal(capPecasDiariaMedia);

    const mapDias: (keyof DiasAtivos)[] = ['seg', 'ter', 'qua', 'qui', 'sex'];
    let capSemanalAcumuladaPecas = 0;

    for (let d = 0; d < 5; d++) {
      const diaNome = mapDias[d];
      let horasDesteDia = Number(horasTurnoBase);

      if (horaExtraDia && diasHEDia[diaNome]) horasDesteDia += 2.0;
      if (revAlmoco && diasAlmoco[diaNome]) horasDesteDia += 1.0;
      if (noturno && diasNoturno[diaNome]) {
        horasDesteDia += 8.0;
        if (horaExtraNoite && diasHENoite[diaNome]) horasDesteDia += 2.0;
      }
      capSemanalAcumuladaPecas += (horasDesteDia * pecasPorHora);
    }

    if (sabado5h) {
      capSemanalAcumuladaPecas += (5.0 * pecasPorHora); // Sábado Fixo 5h
    }
    setPecasSemanaisMax(capSemanalAcumuladaPecas);

    // D) Execução da simulação dia após dia no calendário de furação
    if (capSemanalAcumuladaPecas > 0 && totalPecasAlvo > 0) {
      let numPecasRestantes = totalPecasAlvo;
      let diasSimulados = 0;
      let flagPrazoFechado = false;

      while (numPecasRestantes > 0) {
        diasSimulados++;

        if (diasSimulados % 6 === 0) {
          if (sabado5h) {
            const prodPecasSabado = 5.0 * pecasPorHora;
            if (numPecasRestantes <= prodPecasSabado) {
              const horasRestantesSabado = numPecasRestantes / pecasPorHora;
              setTextoPrazoFuracao(`${diasSimulados - 1} Dias + ${horasRestantesSabado.toFixed(1)}h no Sábado`);
              numPecasRestantes = 0;
              flagPrazoFechado = true;
              break;
            } else {
              numPecasRestantes -= prodPecasSabado;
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

          const prodPecasDesteDia = horasDesteDia * pecasPorHora;

          if (numPecasRestantes <= prodPecasDesteDia) {
            const fracaoDoDia = numPecasRestantes / prodPecasDesteDia;
            const totalDiasFinais = (diasSimulados - 1) + fracaoDoDia;

            if (totalDiasFinais < 1.0) {
              const horasUteisPuras = totalPecasAlvo / pecasPorHora;
              setTextoPrazoFuracao(`${horasUteisPuras.toFixed(1)} Horas Úteis`);
            } else {
              setTextoPrazoFuracao(`${totalDiasFinais.toFixed(1)} Dias Úteis`);
            }

            numPecasRestantes = 0;
            flagPrazoFechado = true;
            break;
          } else {
            numPecasRestantes -= prodPecasDesteDia;
          }
        }

        if (diasSimulados > 150) break;
      }

      if (!flagPrazoFechado && diasSimulados > 6) {
        const sabadosContados = Math.floor(diasSimulados / 6);
        setTextoPrazoFuracao(`${diasSimulados} Dias (Inclui ${sabadosContados} Sáb.)`);
      }

    } else {
      setTextoPrazoFuracao('0 Horas');
    }

  }, [modoEntrada, pedidoSelecionadoId, listaPedidos, produtosBanco, pecasManuais, maquinaConfig, capHoraFurA, capHoraFurB, horasTurnoBase, revAlmoco, horaExtraDia, diasHEDia, noturno, diasNoturno, horaExtraNoite, diasHENoite, sabado5h]);

  const resetarCapacidadeFuracao = () => {
    setCapHoraFurA(85);
    setCapHoraFurB(60);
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
            <Cpu className="w-4 h-4" /> PULSO • CONTROLE DE CNC
          </div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight mt-1">Gargalo Otimizado: Linha de Furação</h1>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded text-xs text-slate-400 w-full sm:w-auto overflow-hidden">
          <FileSpreadsheet className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          <span className="truncate">Cálculo Vinculado: <span className="text-emerald-400 font-bold">Peças por Hora</span></span>
        </div>
      </header>

      {/* SELETOR DE MODOS: IMPORTAR VS MANUAL */}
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

      {/* INPUTS DINÂMICOS DE CARGA */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl mb-6">
        {modoEntrada === 'importar' ? (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Selecione o Pedido para Explodir as Peças:</label>
            {listaPedidos.length === 0 ? (
              <span className="text-xs font-medium text-amber-500 block p-1">Aviso: Nenhum pedido ativo encontrado no sistema. Vá em Pedidos ou use o modo manual.</span>
            ) : (
              <select
                value={pedidoSelecionadoId}
                onChange={(e) => setPedidoSelecionadoId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none"
              >
                {listaPedidos.map((p) => (
                  <option key={p.id} value={p.id}>
                    Pedido Nº {p.numeroPedido} — Cliente: {p.cliente}
                  </option>
                ))}
              </select>
            )}
          </div>
        ) : (
          <div className="max-w-xs">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Digite o Total de Peças para Furação:</label>
            <input
              type="number"
              min="1"
              value={pecasManuais}
              onChange={(e) => setPecasManuais(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 font-mono font-black text-blue-400 text-sm focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* PARÂMETROS DE VELOCIDADE DAS DUAS MÁQUINAS */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Capacidade Máquina A (Peças/h):</label>
          <input type="number" value={capHoraFurA || ''} onChange={(e) => setCapHoraFurA(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm font-mono font-black text-blue-400 focus:outline-none" />
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Capacidade Máquina B (Peças/h):</label>
          <input type="number" value={capHoraFurB || ''} onChange={(e) => setCapHoraFurB(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm font-mono font-black text-blue-400 focus:outline-none" />
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Horas Úteis do Turno:</label>
          <input type="number" step="0.1" value={horasTurnoBase || ''} onChange={(e) => setHorasTurnoBase(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm font-mono font-black text-slate-200 focus:outline-none" />
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <label className="block text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Alocação de Trabalho CNC:</label>
          <select value={maquinaConfig} onChange={(e) => setMaquinaConfig(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-200 focus:outline-none">
            <option value="FUR_A">Utilizar Apenas Máquina A</option>
            <option value="FUR_B">Utilizar Apenas Máquina B</option>
            <option value="TOTAL">Utilizar Ambas em Paralelo (A + B)</option>
          </select>
        </div>
      </div>

      {/* CORPO PRINCIPAL DA TELA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full block box-border">
        
        {/* OPERAÇÃO PCP */}
        <div className="space-y-6 lg:col-span-1 w-full block box-border">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Settings className="w-4 h-4" /> Simulação de Turnos (Furação)
              </h2>
              <button onClick={resetarCapacidadeFuracao} className="text-slate-500 hover:text-slate-300">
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

        {/* COLUNA DE RESULTADOS EM PEÇAS */}
        <div className="lg:col-span-2 space-y-6 w-full block box-border">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            <div className="bg-slate-900 border border-slate-800 p-4 md:p-6 rounded-xl border-l-4 border-l-emerald-500 min-w-0">
              <span className="text-xs text-slate-400 block mb-1 uppercase font-semibold tracking-wider">Prazo Estimado de Furação</span>
              <span className="text-2xl md:text-3xl font-black text-emerald-400 block break-words">{textoPrazoFuracao}</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 md:p-6 rounded-xl border-l-4 border-l-blue-500 min-w-0">
              <span className="text-xs text-slate-400 block mb-1 uppercase font-semibold tracking-wider">Meta Semanal da CNC</span>
              <span className="text-2xl md:text-3xl font-black text-blue-400 block truncate">{pecasSemanaisMax.toFixed(0)} Peças</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-4 w-full block box-border">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-500" /> Detalhes do Rendimento da Furação
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800/80 text-center">
              <div className="min-w-0">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5 truncate">Peças na Fila</div>
                <div className="text-sm md:text-base font-extrabold text-blue-400 truncate">{pecasNecessariasTotal.toFixed(0)} un</div>
              </div>
              <div className="min-w-0">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5 truncate">Velocidade Atual</div>
                <div className="text-sm md:text-base font-extrabold text-slate-200 truncate">{ritmoHoraCalculado} p/h</div>
              </div>
              <div className="min-w-0">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5 truncate">Capacidade/Dia</div>
                <div className="text-sm md:text-base font-extrabold text-amber-400 truncate">{pecasDiaNormal.toFixed(0)} p</div>
              </div>
              <div className="min-w-0">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-0.5 truncate">Tempo Ativo/Dia</div>
                <div className="text-sm md:text-base font-extrabold text-slate-200 truncate">{horasTrabalhadasDiaNormal}h</div>
              </div>
            </div>

            <div className="bg-blue-950/20 border border-blue-900/40 rounded-lg p-3 text-xs text-slate-400 flex items-start gap-2.5">
              <HelpCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-bold text-slate-200">Como funciona o cálculo da furação?</span> Se você escolher **Importar dos Pedidos**, o PULSO desconstrói o lote pegando a receita de peças cadastradas na engenharia e soma a quantidade real de madeira unitária. Se mudar para **Manual**, você simula livremente alterando o número de peças desejado.
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}