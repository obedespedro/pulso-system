'use client';

import React, { useState, useEffect } from 'react';
import { 
  ClipboardList, Plus, Trash2, Save, FileSpreadsheet, Layers, Info, ShoppingCart
} from 'lucide-react';

// --- TIPAGENS DOS DADOS ---
type PecaMovel = {
  id: string;
  nome: string;
  comprimento: number;
  largura: number;
  espessura: number;
  quantidade: number;
  filetarComprimento: number;
  filetarLargura: number;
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

type PedidoFábrica = {
  id: string;
  numeroPedido: string;
  cliente: string;
  prazoCarregamento: string;
  itens: ItemPedido[];
  totalChapasComPerda: number;
  totalMetrosFilete: number;
};

export default function PedidosPage() {
  // --- ESTADOS ---
  const [produtosBanco, setProdutosBanco] = useState<ProdutoLinha[]>([]);
  const [pedidos, setPedidos] = useState<PedidoFábrica[]>([]);

  // Inputs do Pedido Master
  const [numeroPedido, setNumeroPedido] = useState<string>('');
  const [cliente, setCliente] = useState<string>('');
  const [prazoCarregamento, setPrazoCarregamento] = useState<string>('');

  // Controle de Itens adicionados ao pedido atual antes de salvar
  const [itensDoPedidoAtual, setItensDoPedidoAtual] = useState<ItemPedido[]>([]);
  const [produtoSelecionadoId, setProdutoSelecionadoId] = useState<string>('');
  const [corMdfItem, setCorMdfItem] = useState<string>('Branco');
  const [quantidadeItem, setQuantidadeItem] = useState<number>(1);

  // --- CARREGAR BANCO DE PRODUTOS E PEDIDOS EXISTENTES ---
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const produtosSalvos = localStorage.getItem('pulso_produtos_linha');
      if (produtosSalvos) {
        const prods = JSON.parse(produtosSalvos);
        setProdutosBanco(prods);
        if (prods.length > 0) setProdutoSelecionadoId(prods[0].id);
      }

      const pedidosSalvos = localStorage.getItem('pulso_pedidos_fabrica');
      if (pedidosSalvos) {
        setPedidos(JSON.parse(pedidosSalvos));
      }
    }
  }, []);

  // --- SALVAR NO LOCALSTORAGE ---
  const guardarPedidosNoStorage = (novosPedidos: PedidoFábrica[]) => {
    setPedidos(novosPedidos);
    localStorage.setItem('pulso_pedidos_fabrica', JSON.stringify(novosPedidos));
  };

  // --- AUXILIARES DE EXPLOSÃO DE ENGENHARIA ---
  const calcularMetrosFileteUnitario = (pecas: PecaMovel[]) => {
    return pecas.reduce((acc, p) => {
      const totComp = (p.comprimento * p.filetarComprimento) / 1000;
      const totLarg = (p.largura * p.filetarLargura) / 1000;
      return acc + ((totComp + totLarg) * p.quantidade);
    }, 0);
  };

  const calcularAreaChapaUnitario = (pecas: PecaMovel[]) => {
    return pecas.reduce((acc, p) => {
      const areaM2 = (p.comprimento / 1000) * (p.largura / 1000);
      return acc + (areaM2 * p.quantidade);
    }, 0);
  };

  // --- AÇÕES DE MONTAGEM DO PEDIDO ---
  const adicionarItemProvisorio = () => {
    if (!produtoSelecionadoId || quantidadeItem <= 0 || !corMdfItem.trim()) {
      alert('Selecione o produto, informe a cor e uma quantidade maior que zero!');
      return;
    }

    const produtoEncontrado = produtosBanco.find(p => p.id === produtoSelecionadoId);
    if (!produtoEncontrado) return;

    const existe = itensDoPedidoAtual.find(i => i.produtoId === produtoSelecionadoId && i.corMdf.toLowerCase() === corMdfItem.toLowerCase());
    
    if (existe) {
      setItensDoPedidoAtual(itensDoPedidoAtual.map(i => 
        (i.produtoId === produtoSelecionadoId && i.corMdf.toLowerCase() === corMdfItem.toLowerCase())
          ? { ...i, quantidade: i.quantidade + Number(quantidadeItem) } 
          : i
      ));
    } else {
      const novoItem: ItemPedido = {
        id: String(Date.now()),
        produtoId: produtoSelecionadoId,
        nomeExibicao: produtoEncontrado.nomeExibicao,
        corMdf: corMdfItem,
        quantidade: Number(quantidadeItem)
      };
      setItensDoPedidoAtual([...itensDoPedidoAtual, novoItem]);
    }

    setQuantidadeItem(1);
  };

  const removerItemProvisorio = (id: string) => {
    setItensDoPedidoAtual(itensDoPedidoAtual.filter(i => i.id !== id));
  };

  const fecharEGravarPedido = (e: React.FormEvent) => {
    e.preventDefault();

    if (!numeroPedido || !cliente || !prazoCarregamento) {
      alert('Por favor, preencha o número do pedido, cliente e prazo!');
      return;
    }

    if (itensDoPedidoAtual.length === 0) {
      alert('Adicione pelo menos um produto ao pedido antes de salvar!');
      return;
    }

    let acumuladorM2Liquido = 0;
    let acumuladorFilete = 0;

    itensDoPedidoAtual.forEach((item) => {
      const prodOriginal = produtosBanco.find(p => p.id === item.produtoId);
      if (prodOriginal) {
        const m2Unitario = calcularAreaChapaUnitario(prodOriginal.pecas);
        const fileteUnitario = calcularMetrosFileteUnitario(prodOriginal.pecas);

        acumuladorM2Liquido += (m2Unitario * item.quantidade);
        acumuladorFilete += (fileteUnitario * item.quantidade);
      }
    });

    const areaComPerda = acumuladorM2Liquido * 1.17;
    const totalChapasNecessarias = areaComPerda / 5.0875;

    const novoPedido: PedidoFábrica = {
      id: String(Date.now()),
      numeroPedido,
      cliente,
      prazoCarregamento,
      itens: itensDoPedidoAtual,
      totalChapasComPerda: totalChapasNecessarias,
      totalMetrosFilete: acumuladorFilete
    };

    const listaAtualizada = [...pedidos, novoPedido];
    guardarPedidosNoStorage(listaAtualizada);

    setNumeroPedido('');
    setCliente('');
    setPrazoCarregamento('');
    setItensDoPedidoAtual([]);
    alert(`Pedido Nº ${numeroPedido} gerado e calculado com sucesso!`);
  };

  const deletarPedidoDefinitivo = (id: string) => {
    if (confirm('Deseja cancelar e remover este pedido do PCP?')) {
      const filtrados = pedidos.filter(p => p.id !== id);
      guardarPedidosNoStorage(filtrados);
    }
  };

  return (
    <div className="w-full bg-slate-950 text-slate-50 p-4 md:p-6 font-sans block box-border overflow-x-hidden">
      
      {/* HEADER */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-slate-900 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-500 font-bold text-xs tracking-widest uppercase">
            <ClipboardList className="w-4 h-4" /> PULSO • CONTROLE DE CARREGAMENTO
          </div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight mt-1">Explosão de Pedidos para Fábrica</h1>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded text-xs text-slate-400">
          <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
          <span>Cálculo: <span className="text-emerald-400 font-bold">Multiplicador Dinâmico BOM</span></span>
        </div>
      </header>

      {/* GRADE PRINCIPAL */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 w-full block box-border">
        
        {/* ENTRADA DE DADOS E ITENS */}
        <div className="xl:col-span-2 space-y-6">
          <form onSubmit={fecharEGravarPedido} className="bg-slate-900 border border-slate-800 p-4 md:p-6 rounded-xl space-y-6">
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-500" /> 1. Dados de Identificação do Lote
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-400 font-medium mb-1.5">Nº do Pedido:</label>
                <input type="text" value={numeroPedido} onChange={(e) => setNumeroPedido(e.target.value)} placeholder="ex: 4520" className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-blue-400 focus:outline-none" required />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-medium mb-1.5">Nome do Cliente:</label>
                <input type="text" value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="ex: Móveis Limeira Ltda" className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none" required />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-medium mb-1.5">Prazo de Carregamento:</label>
                <input type="date" value={prazoCarregamento} onChange={(e) => setPrazoCarregamento(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none" required />
              </div>
            </div>

            {/* SEÇÃO ADICIONAR PRODUTOS */}
            <div className="border-t border-slate-800 pt-4 space-y-4">
              <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" /> 2. Inserir Itens e Configurar Cor
              </h3>

              {produtosBanco.length === 0 ? (
                <div className="bg-amber-950/20 border border-amber-900/30 rounded-lg p-3 text-xs text-amber-400">
                  Aviso: Você não possui nenhum produto cadastrado na engenharia. Vá na página de Produtos primeiro para criar as receitas bases.
                </div>
              ) : (
                <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <div className="md:col-span-5 w-full">
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Item de Linha:</label>
                    <select value={produtoSelecionadoId} onChange={(e) => setProdutoSelecionadoId(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs font-bold text-slate-200 focus:outline-none">
                      {produtosBanco.map(p => (
                        <option key={p.id} value={p.id}>{p.nomeExibicao}</option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-4 w-full">
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Cor do MDF:</label>
                    <input type="text" value={corMdfItem} onChange={(e) => setCorMdfItem(e.target.value)} placeholder="ex: Branco, Grafite" className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs font-bold text-slate-200 focus:outline-none" />
                  </div>
                  <div className="md:col-span-2 w-full">
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Quantidade:</label>
                    <input type="number" min="1" value={quantidadeItem} onChange={(e) => setQuantidadeItem(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs font-bold text-blue-400 text-center focus:outline-none" />
                  </div>
                  <div className="md:col-span-1 w-full">
                    <button type="button" onClick={adicionarItemProvisorio} className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded font-bold text-xs py-2.5 flex items-center justify-center transition-colors">
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* RENDER LISTA ATUAL DO PEDIDO */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                <div className="p-3 bg-slate-900 text-slate-400 text-[11px] font-bold uppercase tracking-wider grid grid-cols-12 gap-2 border-b border-slate-800">
                  <div className="col-span-5">Descrição do Item</div>
                  <div className="col-span-3 text-center">Cor MDF</div>
                  <div className="col-span-3 text-center">Quantidade</div>
                  <div className="col-span-1 text-right">Ação</div>
                </div>

                {itensDoPedidoAtual.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-600 font-medium">
                    Nenhum item adicionado a este pedido ainda.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-800/60">
                    {itensDoPedidoAtual.map((item) => (
                      <div key={item.id} className="p-3 text-xs grid grid-cols-12 gap-2 items-center hover:bg-slate-900/40">
                        <div className="col-span-5 font-bold text-slate-200 truncate">{item.nomeExibicao.split('(')[0]}</div>
                        <div className="col-span-3 text-center font-semibold text-amber-400 uppercase text-[11px]">{item.corMdf}</div>
                        <div className="col-span-3 text-center font-mono font-black text-blue-400 text-sm">{item.quantidade} un</div>
                        <div className="col-span-1 text-right">
                          <button type="button" onClick={() => removerItemProvisorio(item.id)} className="text-rose-500 hover:text-rose-400 p-1">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* GRAVAR */}
            <div className="border-t border-slate-800 pt-4 flex justify-end">
              <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-6 py-2.5 rounded-lg flex items-center gap-2 transition-colors">
                <Save className="w-4 h-4" /> Explodir Pedido e Enviar para PCP
              </button>
            </div>
          </form>
        </div>

        {/* HISTÓRICO / FILA DE PEDIDOS */}
        <div className="xl:col-span-1 space-y-4">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-4">
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-amber-500" /> Fila de Pedidos Ativos ({pedidos.length})
            </h2>

            {pedidos.length === 0 ? (
              <div className="text-center p-6 text-xs text-slate-500">
                Nenhum pedido ativo em rota de fabricação.
              </div>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
                {pedidos.map((ped) => (
                  <div key={ped.id} className="bg-slate-950 border border-slate-800 p-3 rounded-lg space-y-2.5 relative group">
                    <button onClick={() => deletarPedidoDefinitivo(ped.id)} className="absolute top-3 right-3 text-slate-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity p-1">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-blue-950 text-blue-400 font-black rounded border border-blue-900/50 text-[10px]">
                        Nº {ped.numeroPedido}
                      </span>
                      <span className="text-[10px] text-slate-500 font-bold uppercase truncate max-w-[140px]">
                        {ped.cliente}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-400 space-y-1 border-l-2 border-slate-800 pl-2">
                      {ped.itens.map((it, idx) => (
                        <div key={idx} className="flex justify-between items-center pr-2">
                          <span className="truncate max-w-[160px]">
                            <span className="text-blue-400 font-bold">{it.quantidade}x</span> {it.nomeExibicao.split('-')[0]}
                          </span>
                          <span className="text-[9px] bg-slate-900 px-1 py-0.5 rounded text-amber-500 font-bold uppercase">{it.corMdf}</span>
                        </div>
                      ))}
                    </div>

                    {/* BLINDAGEM CONTRA VALORES ANTERIORES DO LOCALSTORAGE (Trava '|| 0' na linha 363) */}
                    <div className="bg-slate-900/60 p-2 rounded border border-slate-900 text-[10px] space-y-1.5">
                      <div className="flex justify-between items-center text-slate-400 font-medium">
                        <span>Carregamento:</span>
                        <span className="text-amber-400 font-bold">
                          {ped.prazoCarregamento ? ped.prazoCarregamento.split('-').reverse().join('/') : '--/--/----'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-slate-800/80 text-center font-mono">
                        <div>
                          <span className="text-[9px] block text-slate-500 font-sans uppercase font-bold">Chapas (+17% Perda)</span>
                          <span className="text-emerald-400 font-bold text-xs">{(ped.totalChapasComPerda || 0).toFixed(1)} un</span>
                        </div>
                        <div>
                          <span className="text-[9px] block text-slate-500 font-sans uppercase font-bold">Filete Total</span>
                          <span className="text-blue-400 font-bold text-xs">{(ped.totalMetrosFilete || 0).toFixed(0)} m</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}