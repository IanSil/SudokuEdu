// sudokuGraph.js

export class SudokuGraph {
  constructor() {
    this.numVertices = 81;
    // Lista de adjacência: Map<number, Set<number>>
    this.adj = new Map();
    this.buildGraph();
  }

  // Constrói os 81 vértices e conecta as arestas (mesma linha, coluna ou bloco 3x3)
  buildGraph() {
    for (let i = 0; i < this.numVertices; i++) {
      this.adj.set(i, new Set());
    }

    for (let v1 = 0; v1 < this.numVertices; v1++) {
      const r1 = Math.floor(v1 / 9);
      const c1 = v1 % 9;
      const b1 = Math.floor(r1 / 3) * 3 + Math.floor(c1 / 3);

      for (let v2 = v1 + 1; v2 < this.numVertices; v2++) {
        const r2 = Math.floor(v2 / 9);
        const c2 = v2 % 9;
        const b2 = Math.floor(r2 / 3) * 3 + Math.floor(c2 / 3);

        if (r1 === r2 || c1 === c2 || b1 === b2) {
          this.adj.get(v1).add(v2);
          this.adj.get(v2).add(v1);
        }
      }
    }
  }

  getNeighbors(vertex) {
    return Array.from(this.adj.get(vertex));
  }

  isColorValid(colors, vertex, color) {
    if (color === 0) return true;
    for (const neighbor of this.adj.get(vertex)) {
      if (colors[neighbor] === color) {
        return false;
      }
    }
    return true;
  }

  getAvailableColors(colors, vertex) {
    const usedColors = new Set();
    for (const neighbor of this.adj.get(vertex)) {
      if (colors[neighbor] !== 0) {
        usedColors.add(colors[neighbor]);
      }
    }
    const available = [];
    for (let c = 1; c <= 9; c++) {
      if (!usedColors.has(c)) available.push(c);
    }
    return available;
  }

  // Heurística MRV (Minimum Remaining Values)
  selectNextVertexMRV(colors) {
    let minOptions = 10;
    let selectedVertex = -1;

    for (let v = 0; v < this.numVertices; v++) {
      if (colors[v] === 0) {
        const optionsCount = this.getAvailableColors(colors, v).length;
        if (optionsCount < minOptions) {
          minOptions = optionsCount;
          selectedVertex = v;
          if (minOptions === 1) break;
        }
      }
    }
    return selectedVertex;
  }

  // Encontra o melhor próximo passo lógico no grafo:
  // Prioriza o vértice vazio (ou errado) com o menor número de candidatos válidos
  getNextLogicalHint(currentBoard, solutionBoard) {
    let bestVertex = -1;
    let minOptions = 10;
    let bestCandidates = [];

    for (let v = 0; v < this.numVertices; v++) {
      // Considera células vazias ou células onde o jogador digitou um número errado
      if (currentBoard[v] === 0 || currentBoard[v] !== solutionBoard[v]) {
        // Para avaliar os vizinhos corretamente, ignoramos valores errados temporariamente
        const cleanBoard = currentBoard.map((val, idx) =>
          val === solutionBoard[idx] ? val : 0
        );
        const candidates = this.getAvailableColors(cleanBoard, v);

        if (candidates.length < minOptions) {
          minOptions = candidates.length;
          bestVertex = v;
          bestCandidates = candidates;
          if (minOptions === 1) break; // Encontrou uma célula com dedução direta (1 única opção)
        }
      }
    }

    if (bestVertex === -1) return null;

    return {
      vertex: bestVertex,
      value: solutionBoard[bestVertex],
      candidatesCount: bestCandidates.length,
    };
  }
  
  // Resolvedor por Coloração de Grafos (Backtracking + MRV)
  solve(colors, randomize = false) {
    const vertex = this.selectNextVertexMRV(colors);
    if (vertex === -1) return true;

    let candidates = this.getAvailableColors(colors, vertex);
    if (randomize) {
      candidates = candidates.sort(() => Math.random() - 0.5);
    }

    for (const color of candidates) {
      colors[vertex] = color;
      if (this.solve(colors, randomize)) {
        return true;
      }
      colors[vertex] = 0;
    }

    return false;
  }

  // Conta quantas soluções existem (para garantir solução única)
  countSolutions(colors, limit = 2) {
    const vertex = this.selectNextVertexMRV(colors);
    if (vertex === -1) return 1;

    let count = 0;
    const candidates = this.getAvailableColors(colors, vertex);

    for (const color of candidates) {
      colors[vertex] = color;
      count += this.countSolutions(colors, limit);
      colors[vertex] = 0;
      if (count >= limit) break;
    }
    return count;
  }

  // Auxiliar: calcula quantos números ainda restam na linha, coluna e quadrante de um vértice
  getRegionCounts(board, vertex) {
    const r = Math.floor(vertex / 9);
    const c = vertex % 9;
    const bRow = Math.floor(r / 3) * 3;
    const bCol = Math.floor(c / 3) * 3;

    let rowFilled = 0;
    let colFilled = 0;
    let boxFilled = 0;

    for (let i = 0; i < 9; i++) {
      if (board[r * 9 + i] !== 0) rowFilled++;
      if (board[i * 9 + c] !== 0) colFilled++;
      const br = bRow + Math.floor(i / 3);
      const bc = bCol + (i % 3);
      if (board[br * 9 + bc] !== 0) boxFilled++;
    }

    return { rowFilled, colFilled, boxFilled };
  }

  // Gera um tabuleiro balanceado com simetria rotacional e distribuição uniforme
  generatePuzzle(holes = 40) {
    const board = new Array(81).fill(0);
    this.solve(board, true);
    const solution = [...board];

    // Define o mínimo de pistas que cada linha, coluna e quadrante deve manter
    // Ex: Fácil (30 buracos) mantém min 4 por região; Difícil (52 buracos) mantém min 2
    const minCluesPerRegion = holes <= 32 ? 4 : holes <= 44 ? 3 : 2;

    // Lista apenas a primeira metade dos vértices (0 a 40), pois usaremos pares simétricos (v e 80 - v)
    const halfVertices = Array.from({ length: 41 }, (_, i) => i);

    let removed = 0;
    let attempts = 0;

    while (removed < holes && attempts < 120) {
      attempts++;

      // Ordena os candidatos priorizando vértices em regiões mais cheias + fator aleatório
      const candidates = halfVertices
        .filter((v) => board[v] !== 0)
        .sort((a, b) => {
          const countA = this.getRegionCounts(board, a);
          const countB = this.getRegionCounts(board, b);
          const scoreA = countA.rowFilled + countA.colFilled + countA.boxFilled;
          const scoreB = countB.rowFilled + countB.colFilled + countB.boxFilled;
          // Quanto mais cheia a região, maior a prioridade para remover dali
          return scoreB - scoreA + (Math.random() * 4 - 2);
        });

      if (candidates.length === 0) break;

      let progressMade = false;

      for (const v of candidates) {
        if (removed >= holes) break;

        const symV = 80 - v; // Vértice simétrico (rotação 180°)
        const isCenter = v === symV;

        if (board[v] === 0 || (!isCenter && board[symV] === 0)) continue;

        // Verifica se remover v e symV respeita o mínimo de números por linha/coluna/quadrante
        const statsV = this.getRegionCounts(board, v);
        const statsSym = this.getRegionCounts(board, symV);

        const minRemaining = isCenter
          ? minCluesPerRegion + 1
          : minCluesPerRegion + 2;

        if (
          statsV.rowFilled < minRemaining ||
          statsV.colFilled < minRemaining ||
          statsV.boxFilled < minRemaining ||
          statsSym.rowFilled < minRemaining ||
          statsSym.colFilled < minRemaining ||
          statsSym.boxFilled < minRemaining
        ) {
          continue;
        }

        // Faz o backup e remove o par simétrico
        const backupV = board[v];
        const backupSym = board[symV];

        board[v] = 0;
        if (!isCenter) board[symV] = 0;

        // Valida se o grafo continua tendo solução única
        const copy = [...board];
        if (this.countSolutions(copy, 2) === 1) {
          removed += isCenter ? 1 : 2;
          progressMade = true;
          break; // Reavalia as regiões mais cheias a cada remoção bem-sucedida
        } else {
          // Restaura caso gere mais de uma solução
          board[v] = backupV;
          if (!isCenter) board[symV] = backupSym;
        }
      }

      if (!progressMade) break;
    }

    return { puzzle: board, solution };
  }
}