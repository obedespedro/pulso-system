'use client';

import React, { useState, useEffect } from 'react';
import { 
  Package, Plus, Trash2, Save, Layers, Box
} from 'lucide-react';

type PecaMovel = {
  id: string;
  nome: string;
  comprimento: number;
  largura: number;
  espessura: number;
  quantidade: number;
  filetarComprimento: number;
  filetarLargura: number;
  passaFuracao: boolean;
  volumePertencente: string;
};

type VolumeMovel = {
  id: string;
  nomeVolume: string;
};

type ProdutoLinha = {
  id: string;
  categoria: 'ARMÁRIO' | 'GAVETEIRO' | 'MESA RETA' | 'PLATAFORMA' | 'REUNIÃO';
  linha: string;
  nomeExibicao: string;
  volumes: VolumeMovel[];
  pecas: PecaMovel[];
};

export default function ProdutosPage() {
  const [produtos, setProdutos] = useState<ProdutoLinha[]>([]);
  const [categoriaSel, setCategoriaSel] = useState<ProdutoLinha['categoria']>('ARMÁRIO');
  const [linhaInput, setLinhaInput] = useState<string>('Linha A');
  const [nomeInput, setNomeInput] = useState<string>('Armário Diretor Alto');
  
  const [volumesAtual, setVolumesAtual] = useState<VolumeMovel[]>([]);
  const [pecasAtual, setPecasAtual] = useState<PecaMovel[]>([]);

  const [novoVolumeNome, setNovoVolumeNome] = useState<string>('');

  const [novaPecaNome, setNovaPecaNome] = useState<string>('');
  const [novaPecaComp, setNovaPecaComp] = useState<number>(0);
  const [novaPecaLarg, setNovaPecaLarg] = useState<number>(0);
  const [novaPecaEsp, setNovaPecaEsp] = useState<number>(15);
  const [novaPecaQtd, setNovaPecaQtd] = useState<number>(1);
  const [novaPecaFiletComp, setNovaPecaFiletComp] = useState<number>(0);
  const [novaPecaFiletLarg, setNovaPecaFiletLarg] = useState<number>(0);
  const [novaPecaPassaFuracao, setNovaPecaPassaFuracao] = useState<boolean>(true);
  const [volumeSelecionadoId, setVolumeSelecionadoId] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const salvos = localStorage.getItem('pulso_produtos_linha');
      if (salvos) setProdutos(JSON.parse(salvos));
    }
  }, []);

  const adicionarVolumeNaLista = () => {
    if (!novoVolumeNome.trim()) {
      alert('Digite um nome para o volume!');
      return;
    }
    const novoVol: VolumeMovel = {
      id: String(Date.now()),
      nomeVolume: novoVolumeNome
    };
    const listaAtualizada = [...volumesAtual, novoVol];
    setVolumesAtual(listaAtualizada);
    if (listaAtualizada.length === 1) setVolumeSelecionadoId(novoVol.id);
    setNovoVolumeNome('');
  };

  const adicionarPecaNaLista = () => {
    if (volumesAtual.length === 0) {
      alert('Cadastre pelo menos um Volume antes de incluir as peças!');
      return;
    }
    if (!novaPecaNome || novaPecaComp <= 0 || novaPecaLarg <= 0 || novaPecaQtd <= 0) {
      alert('Preencha os dados da peça corretamente!');
      return;
    }

    const novaPeca: PecaMovel = {
      id: String(Date.now()),
      nome: novaPecaNome,
      comprimento: Number(novaPecaComp),
      largura: Number(novaPecaLarg),
      espessura: Number(novaPecaEsp),
      quantidade: Number(novaPecaQtd),
      filetarComprimento: Number(novaPecaFiletComp),
      filetarLargura: Number(novaPecaFiletLarg),
      passaFuracao: novaPecaPassaFuracao,
      volumePertencente: volumeSelecionadoId
    };

    setPecasAtual([...pecasAtual, novaPeca]);
    setNovaPecaNome('');
    setNovaPecaComp(0);
    setNovaPecaLarg(0);
    setNovaPecaQtd(1);
    setNovaPecaFiletComp(0);
    setNovaPecaFiletLarg(0);
    setNovaPecaPassaFuracao(true);
  };

  const salvarProdutoCompleto = (e: React.FormEvent) => {
    e.preventDefault();
    if (volumesAtual.length === 0 || pecasAtual.length === 0) {
      alert('O produto precisa de pelo menos 1 volume e 1 peça vinculada!');
      return;
    }

    const novoProduto: ProdutoLinha = {
      id: String(Date.now()),
      categoria: categoriaSel,
      linha: linhaInput,
      nomeExibicao: `${categoriaSel} ${nomeInput} (${linhaInput})`,
      volumes: volumesAtual,
      pecas: pecasAtual
    };

    const listaAtualizada = [...produtos, novoProduto];
    setProdutos(listaAtualizada);
    localStorage.setItem('pulso_produtos_linha', JSON.stringify(listaAtualizada));

    setNomeInput('');
    setVolumesAtual([]);
    setPecasAtual([]);
    alert('Produto gravado com sucesso!');
  };

  return (
    <div className="w-full bg-slate-950 text-slate-50 p-4 md:p-6 font-sans block box-border overflow-x-hidden">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-slate-900 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-500 font-bold text-xs tracking-widest uppercase">
            <Package className="w-4 h-4" /> PULSO • ENGENHARIA DE ESTRUTURA
          </div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight mt-1">Estrutura de Itens e Volumes</h1>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 w-full block box-border">
        <div className="xl:col-span-2 space-y-6">
          <form onSubmit={salvarProdutoCompleto} className="bg-slate-900 border border-slate-800 p-4 md:p-6 rounded-xl space-y-6">
            
            {/* INFORMAÇÕES DO MÓVEL */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-400 font-medium mb-1.5">Tipo de Produto:</label>
                <select value={categoriaSel} onChange={(e) => setCategoriaSel(e.target.value as ProdutoLinha['categoria'])} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none">
                  <option value="ARMÁRIO">Armário</option>
                  <option value="GAVETEIRO">Gaveteiro</option>
                  <option value="MESA RETA">Mesa Reta</option>
                  <option value="PLATAFORMA">Plataforma</option>
                  <option value="REUNIÃO">Mesa de Reunião</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-medium mb-1.5">Variação / Linha:</label>
                <input type="text" value={linhaInput} onChange={(e) => setLinhaInput(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none" required />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-medium mb-1.5">Modelo / Especificação:</label>
                <input type="text" value={nomeInput} onChange={(e) => setNomeInput(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none" required />
              </div>
            </div>

            {/* CADASTRO DE VOLUMES */}
            <div className="border-t border-slate-800 pt-4 space-y-3">
              <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-2">
                <Box className="w-4 h-4" /> Passo 1.5: Definir Caixas de Volumes do Produto
              </h3>
              <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl flex gap-3 items-end max-w-md">
                <div className="flex-1">
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Nome da Caixa:</label>
                  <input type="text" value={novoVolumeNome} onChange={(e) => setNovoVolumeNome(e.target.value)} placeholder="ex: Volume 1/2 - Laterais" className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-100 focus:outline-none" />
                </div>
                <button type="button" onClick={adicionarVolumeNaLista} className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-1.5 rounded transition-colors">
                  + Criar Caixa
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {volumesAtual.map(v => (
                  <span key={v.id} className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs font-bold text-slate-300 flex items-center gap-2">
                    <Box className="w-3.5 h-3.5 text-blue-400" /> {v.nomeVolume}
                    <button type="button" onClick={() => setVolumesAtual(volumesAtual.filter(x => x.id !== v.id))} className="text-rose-500 font-bold hover:text-rose-400 ml-1">×</button>
                  </span>
                ))}
              </div>
            </div>

            {/* FORMULÁRIO DE PEÇAS DIVIDIDO EM 2 LINHAS LÓGICAS */}
            <div className="border-t border-slate-800 pt-4 space-y-4">
              <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4" /> Passo 2: Alocar Peças, Furações e Bordas
              </h3>

              <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl space-y-4">
                
                {/* LINHA 1: DADOS GEOMÉTRICOS E QUANTIDADE */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-4">
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Nome da Peça:</label>
                    <input type="text" value={novaPecaNome} onChange={(e) => setNovaPecaNome(e.target.value)} placeholder="ex: Lateral Esquerda" className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Comp. (mm):</label>
                    <input type="number" value={novaPecaComp || ''} onChange={(e) => setNovaPecaComp(Number(e.target.value))} placeholder="0" className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-bold text-blue-400 focus:outline-none" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Larg. (mm):</label>
                    <input type="number" value={novaPecaLarg || ''} onChange={(e) => setNovaPecaLarg(Number(e.target.value))} placeholder="0" className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-bold text-blue-400 focus:outline-none" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Espessura:</label>
                    <select value={novaPecaEsp} onChange={(e) => setNovaPecaEsp(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-200 focus:outline-none">
                      <option value={15}>15 mm</option>
                      <option value={18}>18 mm</option>
                      <option value={25}>25 mm</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Qtd:</label>
                    <input type="number" min="1" value={novaPecaQtd} onChange={(e) => setNovaPecaQtd(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-bold text-slate-100 text-center focus:outline-none" />
                  </div>
                </div>

                {/* LINHA 2: PROCESSO, ROTEAMENTO INTERNO E INCLUSÃO */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end pt-2 border-t border-slate-800/40">
                  <div className="sm:col-span-4">
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase text-blue-400">Caixa Destino (Volume):</label>
                    <select value={volumeSelecionadoId} onChange={(e) => setVolumeSelecionadoId(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-200 font-bold focus:outline-none">
                      {volumesAtual.length === 0 ? <option value="">Crie uma caixa acima...</option> : volumesAtual.map(v => <option key={v.id} value={v.id}>{v.nomeVolume}</option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Furação CNC?</label>
                    <select value={String(novaPecaPassaFuracao)} onChange={(e) => setNovaPecaPassaFuracao(e.target.value === 'true')} className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs font-bold focus:outline-none">
                      <option value="true">Sim</option>
                      <option value="false">Não</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Filetar C. (Lados):</label>
                    <select value={novaPecaFiletComp} onChange={(e) => setNovaPecaFiletComp(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs focus:outline-none">
                      <option value={0}>0 Lados</option>
                      <option value={1}>1 Lado</option>
                      <option value={2}>2 Lados</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Filetar L. (Lados):</label>
                    <select value={novaPecaFiletLarg} onChange={(e) => setNovaPecaFiletLarg(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs focus:outline-none">
                      <option value={0}>0 Lados</option>
                      <option value={1}>1 Lado</option>
                      <option value={2}>2 Lados</option>
                    </select>
                  </div>
                  
                  {/* BOTÃO DE INCLUSÃO OTIMIZADO */}
                  <div className="sm:col-span-2">
                    <button type="button" onClick={adicionarPecaNaLista} className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded font-bold text-xs h-[32px] flex items-center justify-center gap-1 transition-colors shadow">
                      <Plus className="w-4 h-4" /> Incluir Peça
                    </button>
                  </div>
                </div>

              </div>

              {/* LISTAGEM PREVIAMENTE ADICIONADA */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                <div className="p-3 bg-slate-900 text-slate-400 text-[11px] font-bold uppercase grid grid-cols-12 gap-2 border-b border-slate-800">
                  <div className="col-span-3">Nome da Peça</div>
                  <div className="col-span-3 text-center">Dimensões</div>
                  <div className="col-span-1 text-center">Qtd</div>
                  <div className="col-span-3 text-center">Caixa / Volume</div>
                  <div className="col-span-1 text-center">Borda</div>
                  <div className="col-span-1 text-right">Ação</div>
                </div>

                {pecasAtual.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-600">Nenhuma peça cadastrada na receita ainda.</div>
                ) : (
                  <div className="divide-y divide-slate-800/60">
                    {pecasAtual.map((p) => {
                      const volNome = volumesAtual.find(v => v.id === p.volumePertencente)?.nomeVolume || 'Volume Padrão';
                      return (
                        <div key={p.id} className="p-2.5 text-xs grid grid-cols-12 gap-2 items-center hover:bg-slate-900/40">
                          <div className="col-span-3 font-bold text-slate-200 truncate">{p.nome}</div>
                          <div className="col-span-3 text-center font-mono text-slate-400">{p.comprimento}x{p.largura}x{p.espessura}mm</div>
                          <div className="col-span-1 text-center font-black text-blue-400">{p.quantidade}x</div>
                          <div className="col-span-3 text-center text-blue-400 font-bold truncate">📦 {volNome}</div>
                          <div className="col-span-1 text-center font-mono text-[10px] text-slate-400">{p.filetarComprimento}C | {p.filetarLargura}L</div>
                          <div className="col-span-1 text-right">
                            <button type="button" onClick={() => setPecasAtual(pecasAtual.filter(x => x.id !== p.id))} className="text-rose-500 hover:text-rose-400 p-1">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-slate-800 pt-4 flex justify-end">
              <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-6 py-2.5 rounded-lg flex items-center gap-2 transition-colors">
                <Save className="w-4 h-4" /> Gravar Engenharia do Móvel
              </button>
            </div>
          </form>
        </div>

        {/* PRODUTOS ATIVOS */}
        <div className="xl:col-span-1 bg-slate-900 border border-slate-800 p-4 rounded-xl max-h-[600px] overflow-y-auto">
          <h2 className="text-sm font-bold text-slate-200 uppercase border-b border-slate-800 pb-2">Modelos Gravados ({produtos.length})</h2>
          <div className="space-y-3 mt-4">
            {produtos.map((prod) => (
              <div key={prod.id} className="bg-slate-950 border border-slate-800 p-3 rounded-lg">
                <button onClick={() => {
                  const f = produtos.filter(p => p.id !== prod.id); setProdutos(f);
                  localStorage.setItem('pulso_produtos_linha', JSON.stringify(f));
                }} className="absolute top-2 right-2 text-slate-600 hover:text-rose-400 p-1">×</button>
                <div className="text-[10px] text-slate-500 font-bold uppercase">{prod.linha} • {prod.categoria}</div>
                <h4 className="text-xs font-black text-slate-200 mt-0.5">{prod.nomeExibicao.split('(')[0]}</h4>
                <div className="mt-2 text-[10px] text-slate-400 font-mono bg-slate-900/50 p-2 rounded">
                  <div className="font-bold text-blue-400 uppercase text-[9px] mb-1">Caixas Cadastradas: {prod.volumes?.length || 1} un</div>
                  {prod.volumes?.map((v, i) => (
                    <div key={i}>• {v.nomeVolume}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}